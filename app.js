(() => {
  const TOPICS_CONTAINER = document.getElementById('topics');
  const CONTENT = document.getElementById('content');
  const SEARCH = document.getElementById('search');
  const EXPAND = document.getElementById('expandAll');
  const COLLAPSE = document.getElementById('collapseAll');

  // Utility to create elements easily
  const el = (tag, cls, txt) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt) e.textContent = txt;
    return e;
  };

  // Load JSON and render full page
  async function load() {
    try {
      const resp = await fetch('contenido.json');
      if (!resp.ok) throw new Error('No se pudo cargar contenido.json');
      const data = await resp.json();
      window.__CONTENT = data; // debugging global
      renderSidebar(data);
      renderContent(data[0]);
    } catch (err) {
      CONTENT.innerHTML = `<p class="hint">Error cargando contenido: ${err.message}</p>`;
      console.error(err);
    }
  }

  // Sidebar with topics list
  function renderSidebar(data) {
    TOPICS_CONTAINER.innerHTML = '';

    data.forEach((topic, idx) => {
      const item = el('div', 'topic-item', `${idx + 1}. ${topic.title}`);
      item.dataset.index = idx;

      item.addEventListener('click', () => {
        document.querySelectorAll('.topic-item').forEach(x => x.classList.remove('active'));
        item.classList.add('active');
        renderContent(topic);
      });

      TOPICS_CONTAINER.appendChild(item);
    });

    // highlight first topic
    const first = TOPICS_CONTAINER.querySelector('.topic-item');
    if (first) first.classList.add('active');
  }

  // RENDER MAIN CONTENT
  function renderContent(topic) {
    CONTENT.innerHTML = '';

    const title = el('h2', 'topic-title', topic.title);
    CONTENT.appendChild(title);

    topic.blocks.forEach(block => {

      // --- TEXT ---
      if (block.type === 'text') {
        CONTENT.appendChild(el('p', 'block-text', block.content));
      }

      // --- LIST ---
      if (block.type === 'list') {
        const wrap = el('div', 'block-list');
        const ul = document.createElement('ul');
        block.content.forEach(li => {
          ul.appendChild(el('li', null, li));
        });
        wrap.appendChild(ul);
        CONTENT.appendChild(wrap);
      }

      // --- EXAMPLE ---
      if (block.type === 'example') {
        CONTENT.appendChild(el('div', 'block-example', block.content));
      }

      // --- WARNING ---
      if (block.type === 'warning') {
        CONTENT.appendChild(el('div', 'block-warning', block.content));
      }

      // --- DEFINITION ---
      if (block.type === 'definition') {
        const d = el('div', 'definition');
        const term = el('strong', null, block.term + ': ');
        d.appendChild(term);
        d.append(block.content);
        CONTENT.appendChild(d);
      }

      // --- COLLAPSIBLE ---
      if (block.type === 'collapsible') {
        const box = el('div', 'block');
        const head = el('div', 'block-head');
        head.appendChild(el('h3', null, block.title));

        const toggle = el('button', null, 'Mostrar');
        toggle.style.cursor = 'pointer';
        head.appendChild(toggle);

        const body = el('div', 'block-body');
        body.style.display = 'none';

        if (Array.isArray(block.content)) {
          block.content.forEach(b => {
            const p = el('p', 'block-text', typeof b === 'string' ? b : b.content);
            body.appendChild(p);
          });
        } else {
          body.innerHTML = `<p class="block-text">${block.content}</p>`;
        }

        box.appendChild(head);
        box.appendChild(body);

        toggle.addEventListener('click', () => {
          const shown = body.style.display === 'block';
          body.style.display = shown ? 'none' : 'block';
          toggle.textContent = shown ? 'Mostrar' : 'Ocultar';
        });

        CONTENT.appendChild(box);
      }

      // --- INTERACTIVE TABLE (NUEVO) ---
      if (block.type === 'interactive-table') {
        const table = document.createElement('table');
        table.classList.add('interactive-table');

        // HEADER
        const thead = document.createElement('thead');
        const hr = document.createElement('tr');

        block.headers.forEach(h => {
          const th = document.createElement('th');
          th.textContent = h;
          hr.appendChild(th);
        });

        thead.appendChild(hr);
        table.appendChild(thead);

        // BODY
        const tbody = document.createElement('tbody');

        block.rows.forEach(row => {
          const tr = document.createElement('tr');

          row.forEach(cell => {
            const td = document.createElement('td');

            // Si es número → input editable
            if (!isNaN(cell) && String(cell).trim() !== "") {
              const input = document.createElement('input');
              input.type = 'number';
              input.value = cell;
              input.classList.add('table-input');
              td.appendChild(input);
            } else {
              td.textContent = cell;
            }

            tr.appendChild(td);
          });

          tbody.appendChild(tr);
        });

        table.appendChild(tbody);
        CONTENT.appendChild(table);
      }

    });
  }

  // SEARCH BAR
  SEARCH.addEventListener('input', e => {
    const q = e.target.value.toLowerCase().trim();
    const data = window.__CONTENT || [];

    if (!q) {
      renderSidebar(data);
      return;
    }

    const filtered = data.filter(t => {
      if (t.title.toLowerCase().includes(q)) return true;
      return t.blocks.some(b => JSON.stringify(b).toLowerCase().includes(q));
    });

    renderSidebar(filtered);
    if (filtered.length) {
      renderContent(filtered[0]);
    } else {
      CONTENT.innerHTML = '<p class="hint">No se encontraron resultados</p>';
    }
  });

  // Expandir todos los colapsables
  EXPAND.addEventListener('click', () => {
    document.querySelectorAll('.block-body').forEach(b => {
      b.style.display = 'block';
      const btn = b.parentElement.querySelector('button');
      if (btn) btn.textContent = 'Ocultar';
    });
  });

  // Contraer todos los colapsables
  COLLAPSE.addEventListener('click', () => {
    document.querySelectorAll('.block-body').forEach(b => {
      b.style.display = 'none';
      const btn = b.parentElement.querySelector('button');
      if (btn) btn.textContent = 'Mostrar';
    });
  });

  // INIT
  load();
})();
