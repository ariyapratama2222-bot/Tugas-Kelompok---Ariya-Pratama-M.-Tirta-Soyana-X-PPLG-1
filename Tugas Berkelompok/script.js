// script.js
document.addEventListener('DOMContentLoaded', function () {
  /* --------------------------
     Insert search bar into navbar
     -------------------------- */
  const navbar = document.querySelector('.navbar');
  const nav = navbar.querySelector('nav');

  // create wrapper for controls (search + toggle)
  const controls = document.createElement('div');
  controls.className = 'nav-controls';
  controls.style.display = 'flex';
  controls.style.alignItems = 'center';
  controls.style.gap = '10px';

  // Search input
  const searchInput = document.createElement('input');
  searchInput.type = 'search';
  searchInput.placeholder = 'Cari artikel...';
  searchInput.id = 'top-search';
  // basic inline style to avoid requiring CSS edits
  searchInput.style.padding = '8px 10px';
  searchInput.style.border = '1px solid rgba(0,0,0,0.12)';
  searchInput.style.borderRadius = '8px';
  searchInput.style.minWidth = '180px';

  // Clear button
  const clearBtn = document.createElement('button');
  clearBtn.type = 'button';
  clearBtn.textContent = '✕';
  clearBtn.title = 'Hapus pencarian';
  clearBtn.style.border = 'none';
  clearBtn.style.background = 'transparent';
  clearBtn.style.fontSize = '14px';
  clearBtn.style.cursor = 'pointer';
  clearBtn.style.display = 'none';

  controls.appendChild(searchInput);
  controls.appendChild(clearBtn);

  // Mobile nav toggle (hamburger)
  const navToggle = document.createElement('button');
  navToggle.className = 'nav-toggle';
  navToggle.title = 'Menu';
  navToggle.innerHTML = '&#9776;'; // hamburger glyph
  navToggle.style.fontSize = '20px';
  navToggle.style.border = 'none';
  navToggle.style.background = 'transparent';
  navToggle.style.cursor = 'pointer';
  navToggle.style.display = 'none'; // will show on small screens
  controls.appendChild(navToggle);

  navbar.appendChild(controls);

  /* --------------------------
     Simple responsive menu behaviour
     -------------------------- */
  function handleResize() {
    if (window.innerWidth <= 720) {
      nav.style.display = 'none';
      navToggle.style.display = 'inline-block';
    } else {
      nav.style.display = '';
      navToggle.style.display = 'none';
    }
  }

  navToggle.addEventListener('click', function () {
    if (nav.style.display === 'none' || getComputedStyle(nav).display === 'none') {
      nav.style.display = 'flex';
      nav.style.flexDirection = 'column';
      nav.style.background = '#fff';
      nav.style.position = 'absolute';
      nav.style.top = '60px';
      nav.style.right = '20px';
      nav.style.padding = '12px';
      nav.style.boxShadow = '0 6px 18px rgba(0,0,0,0.12)';
      nav.style.borderRadius = '10px';
    } else {
      nav.style.display = 'none';
    }
  });

  window.addEventListener('resize', handleResize);
  handleResize();

  /* --------------------------
     Search / Filter logic
     -------------------------- */
  const hero = document.querySelector('.hero-article');
  const cards = Array.from(document.querySelectorAll('.article-card'));

  function normalizeText(str) {
    return (str || '').toLowerCase().trim();
  }

  function matchesCard(cardEl, query) {
    const title = cardEl.querySelector('h4') ? cardEl.querySelector('h4').innerText : '';
    const p = cardEl.querySelector('p') ? cardEl.querySelector('p').innerText : '';
    return normalizeText(title + ' ' + p).includes(query);
  }

  function matchesHero(query) {
    if (!hero) return false;
    const title = hero.querySelector('h2') ? hero.querySelector('h2').innerText : '';
    const p = hero.querySelector('p') ? hero.querySelector('p').innerText : '';
    return normalizeText(title + ' ' + p).includes(query);
  }

  function doFilter(queryRaw) {
    const q = normalizeText(queryRaw);
    let visibleAny = false;

    // Hero article
    if (hero) {
      if (q === '' || matchesHero(q)) {
        hero.style.display = '';
        visibleAny = true;
      } else {
        hero.style.display = 'none';
      }
    }

    // Article cards
    cards.forEach(card => {
      if (q === '' || matchesCard(card, q)) {
        card.style.display = '';
        visibleAny = true;
      } else {
        card.style.display = 'none';
      }
    });

    // show clear button conditionally
    clearBtn.style.display = q === '' ? 'none' : 'inline-block';

    return visibleAny;
  }

  searchInput.addEventListener('input', function (e) {
    doFilter(e.target.value);
  });

  clearBtn.addEventListener('click', function () {
    searchInput.value = '';
    doFilter('');
    searchInput.focus();
  });

  /* --------------------------
     Click-to-open article (demo)
     -------------------------- */
  function openArticlePreview(title, excerpt) {
    // Simple modal-like overlay
    const overlay = document.createElement('div');
    overlay.style.position = 'fixed';
    overlay.style.left = 0;
    overlay.style.top = 0;
    overlay.style.width = '100%';
    overlay.style.height = '100%';
    overlay.style.background = 'rgba(0,0,0,0.5)';
    overlay.style.display = 'flex';
    overlay.style.alignItems = 'center';
    overlay.style.justifyContent = 'center';
    overlay.style.zIndex = 9999;

    const box = document.createElement('div');
    box.style.background = '#fff';
    box.style.padding = '22px';
    box.style.maxWidth = '720px';
    box.style.borderRadius = '12px';
    box.style.boxShadow = '0 8px 30px rgba(0,0,0,0.2)';
    box.innerHTML = `<h3 style="margin-bottom:8px;font-family:inherit">${title}</h3>
                     <p style="color:#444">${excerpt}</p>
                     <div style="text-align:right;margin-top:12px">
                       <button id="closePreviewBtn" style="padding:8px 12px;border-radius:8px;border:none;cursor:pointer">Tutup</button>
                     </div>`;

    overlay.appendChild(box);
    document.body.appendChild(overlay);

    document.getElementById('closePreviewBtn').addEventListener('click', function () {
      document.body.removeChild(overlay);
    });

    overlay.addEventListener('click', function (ev) {
      if (ev.target === overlay) document.body.removeChild(overlay);
    });
  }

  // attach click handlers to cards and hero
  cards.forEach(card => {
    card.style.cursor = 'pointer';
    card.addEventListener('click', function () {
      const titleEl = card.querySelector('h4');
      const pEl = card.querySelector('p');
      openArticlePreview(titleEl ? titleEl.innerText : 'Artikel', pEl ? pEl.innerText : '');
    });
  });

  if (hero) {
    hero.style.cursor = 'pointer';
    hero.addEventListener('click', function () {
      const titleEl = hero.querySelector('h2');
      const pEl = hero.querySelector('p');
      openArticlePreview(titleEl ? titleEl.innerText : 'Artikel Utama', pEl ? pEl.innerText : '');
    });
  }

  /* --------------------------
     Load more demo (cloning)
     -------------------------- */
  // create load more button under article list (if not exists)
  const contentMain = document.querySelector('.content');
  let loadMoreBtn = document.getElementById('load-more-btn');
  if (!loadMoreBtn) {
    loadMoreBtn = document.createElement('button');
    loadMoreBtn.id = 'load-more-btn';
    loadMoreBtn.textContent = 'Muat lebih banyak';
    loadMoreBtn.style.display = 'block';
    loadMoreBtn.style.margin = '18px auto';
    loadMoreBtn.style.padding = '10px 16px';
    loadMoreBtn.style.border = 'none';
    loadMoreBtn.style.borderRadius = '10px';
    loadMoreBtn.style.cursor = 'pointer';
    loadMoreBtn.style.boxShadow = '0 4px 12px rgba(0,0,0,0.08)';
    contentMain.appendChild(loadMoreBtn);
  }

  loadMoreBtn.addEventListener('click', function () {
    // clone the first article-card as demo content
    const first = document.querySelector('.article-card');
    if (!first) return;
    const clone = first.cloneNode(true);

    // update text slightly to simulate new article
    const h4 = clone.querySelector('h4');
    const p = clone.querySelector('p');
    const img = clone.querySelector('img');

    // add simple increment id to title so user sees new items
    const timestamp = Date.now().toString().slice(-4);
    if (h4) h4.innerText = h4.innerText + ' — tambahan #' + timestamp;
    if (p) p.innerText = p.innerText;
    if (img) {
      // keep same image; if you want different, swap src here
      img.src = img.src;
    }

    // attach click handler so new cards open preview too
    clone.addEventListener('click', function () {
      const title = clone.querySelector('h4') ? clone.querySelector('h4').innerText : 'Artikel';
      const excerpt = clone.querySelector('p') ? clone.querySelector('p').innerText : '';
      openArticlePreview(title, excerpt);
    });

    // insert before the load more button
    contentMain.insertBefore(clone, loadMoreBtn);
    // ensure cards NodeList used for search/filter includes new item
    cards.push(clone);
    // simple feedback
    loadMoreBtn.textContent = 'Muat lebih banyak (+' + cards.length + ')';
  });

  /* --------------------------
     Small UX nicety: press Enter to search
     -------------------------- */
  searchInput.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') {
      e.preventDefault();
      // just keep it focused; filter already applies on input
      if (!doFilter(searchInput.value)) {
        // if nothing matched, briefly flash background
        searchInput.style.background = '#ffdede';
        setTimeout(() => (searchInput.style.background = ''), 350);
      }
    }
  });
});
