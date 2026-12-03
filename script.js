(function () {
  'use strict';

  var rows = PUZZLE.rows, cols = PUZZLE.cols, words = PUZZLE.words;
  var KEY = 'crucigrama-v1';
  var $ = function (s) { return document.querySelector(s); };

  /* ---------- Textos de la config ---------- */
  document.title = CONFIG.titulo;
  $('#titulo').textContent = CONFIG.titulo;
  $('#subtitulo').textContent = CONFIG.subtitulo;
  $('#intro').textContent = CONFIG.intro;
  $('#modalTitle').textContent = CONFIG.tituloFinal;
  $('#modalSign').textContent = CONFIG.firma;
  CONFIG.mensajeFinal.forEach(function (t) {
    var p = document.createElement('p');
    p.textContent = t;
    $('#modalBody').appendChild(p);
  });
  document.documentElement.style.setProperty('--cols', cols);

  /* ---------- Modelo ---------- */
  var cells = [];
  for (var r = 0; r < rows; r++) { cells.push(new Array(cols).fill(null)); }

  words.forEach(function (w, i) {
    w.index = i;
    w.cells = [];
    for (var k = 0; k < w.answer.length; k++) {
      var rr = w.row + (w.dir === 'D' ? k : 0);
      var cc = w.col + (w.dir === 'A' ? k : 0);
      var cell = cells[rr][cc];
      if (!cell) {
        cell = cells[rr][cc] = { r: rr, c: cc, ans: w.answer[k], words: {}, el: null, input: null, num: 0 };
      }
      cell.words[w.dir] = w;
      w.cells.push(cell);
    }
  });

  var counter = 0;
  for (var r2 = 0; r2 < rows; r2++) {
    for (var c2 = 0; c2 < cols; c2++) {
      var ce = cells[r2][c2];
      if (!ce) continue;
      var starts = false;
      ['A', 'D'].forEach(function (d) {
        if (ce.words[d] && ce.words[d].cells[0] === ce) starts = true;
      });
      if (starts) {
        ce.num = ++counter;
        ['A', 'D'].forEach(function (d) {
          if (ce.words[d] && ce.words[d].cells[0] === ce) ce.words[d].num = ce.num;
        });
      }
    }
  }

  var orderedWords = words.slice().sort(function (a, b) {
    return a.num - b.num || (a.dir === 'A' ? -1 : 1);
  });

  var state = { done: false };
  var cur = { cell: null, dir: 'A' };

  /* ---------- Utilidades ---------- */
  function norm(s) {
    return s.normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase().replace(/[^A-Z]/g, '');
  }
  function allCells() {
    var out = [];
    cells.forEach(function (row) { row.forEach(function (c) { if (c) out.push(c); }); });
    return out;
  }
  function dirName(d) { return d === 'A' ? 'Horizontal' : 'Vertical'; }
  function setStatus(msg) { $('#status').textContent = msg || ''; }

  /* ---------- Render del tablero ---------- */
  var board = $('#board');
  for (var br = 0; br < rows; br++) {
    for (var bc = 0; bc < cols; bc++) {
      var cell = cells[br][bc];
      var div = document.createElement('div');
      div.className = 'cell';
      if (!cell) {
        div.classList.add('block');
      } else {
        if (cell.num) {
          var sp = document.createElement('span');
          sp.className = 'num';
          sp.textContent = cell.num;
          div.appendChild(sp);
        }
        var inp = document.createElement('input');
        inp.type = 'text';
        inp.setAttribute('autocomplete', 'off');
        inp.setAttribute('autocorrect', 'off');
        inp.setAttribute('autocapitalize', 'characters');
        inp.setAttribute('spellcheck', 'false');
        inp.setAttribute('aria-label', 'Casilla fila ' + (br + 1) + ', columna ' + (bc + 1));
        div.appendChild(inp);
        cell.el = div;
        cell.input = inp;
        bindCell(cell);
      }
      board.appendChild(div);
    }
  }

  /* ---------- Render de pistas ---------- */
  orderedWords.forEach(function (w) {
    var li = document.createElement('li');
    li.innerHTML = '<b>' + w.num + '</b><span></span>';
    li.lastChild.textContent = w.clue + ' ';
    var small = document.createElement('small');
    small.textContent = '(' + w.answer.length + ' letras)';
    li.lastChild.appendChild(small);
    li.addEventListener('click', function () { goToWord(w); });
    w.li = li;
    $(w.dir === 'A' ? '#cluesA' : '#cluesD').appendChild(li);
  });

  /* ---------- Selección y movimiento ---------- */
  function select(cell, dir, focus) {
    if (!cell.words[dir]) dir = dir === 'A' ? 'D' : 'A';
    cur = { cell: cell, dir: dir };
    paint();
    if (focus !== false) {
      cell.input.focus();
      try { cell.input.select(); } catch (e) { /* noop */ }
    }
  }

  function paint() {
    allCells().forEach(function (c) { c.el.classList.remove('active', 'hl'); });
    words.forEach(function (w) { w.li.classList.remove('on'); });
    var w = cur.cell && cur.cell.words[cur.dir];
    if (!w) return;
    w.cells.forEach(function (c) { c.el.classList.add('hl'); });
    cur.cell.el.classList.add('active');
    w.li.classList.add('on');
    $('#clueBar').innerHTML =
      '<span class="tag">' + w.num + ' ' + dirName(w.dir) + '</span><span></span>';
    var span = $('#clueBar').lastChild;
    span.textContent = w.clue + ' ';
    var sm = document.createElement('small');
    sm.textContent = '(' + w.answer.length + ' letras)';
    span.appendChild(sm);
  }

  function goToWord(w) {
    var target = w.cells.filter(function (c) { return !c.input.value; })[0] || w.cells[0];
    select(target, w.dir);
  }

  function stepWord(delta) {
    var w = cur.cell.words[cur.dir];
    var i = orderedWords.indexOf(w);
    var next = orderedWords[(i + delta + orderedWords.length) % orderedWords.length];
    goToWord(next);
  }

  function neighbor(cell, dr, dc) {
    var r = cell.r + dr, c = cell.c + dc;
    while (r >= 0 && r < rows && c >= 0 && c < cols) {
      if (cells[r][c]) return cells[r][c];
      r += dr; c += dc;
    }
    return null;
  }

  /* ---------- Eventos de cada casilla ---------- */
  function bindCell(cell) {
    var inp = cell.input;
    var wasSelected = false;

    inp.addEventListener('pointerdown', function () { wasSelected = (cur.cell === cell); });
    inp.addEventListener('click', function () {
      if (wasSelected && cell.words.A && cell.words.D) {
        select(cell, cur.dir === 'A' ? 'D' : 'A');
      } else {
        select(cell, cur.dir);
      }
    });
    inp.addEventListener('focus', function () {
      if (cur.cell !== cell) select(cell, cur.dir, false);
    });

    inp.addEventListener('input', function () {
      var v = norm(inp.value).slice(-1);
      inp.value = v;
      cell.el.classList.remove('ok', 'bad');
      setStatus('');
      if (v) {
        var w = cell.words[cur.dir];
        var idx = w.cells.indexOf(cell);
        if (w.cells[idx + 1]) select(w.cells[idx + 1], cur.dir);
      }
      persist();
      refreshDoneClues();
      if (isSolved()) complete();
    });

    inp.addEventListener('keydown', function (e) {
      var k = e.key;
      var move = null;
      if (k === 'ArrowLeft') move = [0, -1, 'A'];
      else if (k === 'ArrowRight') move = [0, 1, 'A'];
      else if (k === 'ArrowUp') move = [-1, 0, 'D'];
      else if (k === 'ArrowDown') move = [1, 0, 'D'];

      if (move) {
        e.preventDefault();
        var n = neighbor(cell, move[0], move[1]);
        if (n) select(n, move[2]);
        return;
      }
      if (k === 'Tab' || k === 'Enter') {
        e.preventDefault();
        stepWord(e.shiftKey ? -1 : 1);
        return;
      }
      if (k === ' ') {
        e.preventDefault();
        if (cell.words.A && cell.words.D) select(cell, cur.dir === 'A' ? 'D' : 'A');
        return;
      }
      if (k === 'Backspace') {
        e.preventDefault();
        cell.el.classList.remove('ok', 'bad');
        if (inp.value) {
          inp.value = '';
        } else {
          var w = cell.words[cur.dir];
          var idx = w.cells.indexOf(cell);
          if (idx > 0) {
            var prev = w.cells[idx - 1];
            prev.input.value = '';
            prev.el.classList.remove('ok', 'bad');
            select(prev, cur.dir);
          }
        }
        persist();
        refreshDoneClues();
        return;
      }
      if (k === 'Delete') {
        e.preventDefault();
        inp.value = '';
        cell.el.classList.remove('ok', 'bad');
        persist();
        refreshDoneClues();
      }
    });
  }

  /* ---------- Comprobación ---------- */
  function isSolved() {
    return allCells().every(function (c) { return c.input.value === c.ans; });
  }

  function refreshDoneClues() {
    words.forEach(function (w) {
      var ok = w.cells.every(function (c) { return c.input.value === c.ans; });
      w.li.classList.toggle('done', ok);
    });
  }

  function check() {
    var wrong = 0, empty = 0;
    allCells().forEach(function (c) {
      c.el.classList.remove('ok', 'bad');
      var v = c.input.value;
      if (!v) { empty++; }
      else if (v === c.ans) { c.el.classList.add('ok'); }
      else { wrong++; c.el.classList.add('bad'); }
    });
    if (wrong === 0 && empty === 0) { complete(); return; }
    if (wrong === 0) {
      setStatus('¡Todo lo que has puesto está bien! Pero aun te faltan ' + empty + ' letras ');
    } else if (empty === 0) {
      setStatus('Casi lo tienes... hay ' + (wrong === 1 ? '1 letra' : wrong + ' letras') + ' por corregir 🤔');
    } else {
      setStatus('Hay ' + (wrong === 1 ? '1 letra' : wrong + ' letras') + ' mal y te faltan ' + empty + ' por rellenar');
    }
  }

  /* ---------- Final ---------- */
  function complete() {
    var first = !state.done;
    state.done = true;
    allCells().forEach(function (c) { c.el.classList.remove('bad'); c.el.classList.add('ok'); });
    $('#btnPdf').disabled = false;
    $('#btnPdf').title = '';
    $('#btnMsg').hidden = false;
    setStatus('¡Crucigrama completado! 🎉');
    persist();
    if (first) { openModal(); }
  }

  function openModal() {
    $('#modal').hidden = false;
    $('#modalClose').focus();
    launchHearts();
  }
  function closeModal() { $('#modal').hidden = true; }

  function launchHearts() {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var box = $('#hearts');
    var icons = ['💖', '💕', '💗', '❤️', '💘', '✨'];
    for (var i = 0; i < 36; i++) {
      var h = document.createElement('span');
      h.className = 'heart';
      h.textContent = icons[Math.floor(Math.random() * icons.length)];
      h.style.left = Math.random() * 100 + 'vw';
      h.style.fontSize = (18 + Math.random() * 26) + 'px';
      h.style.animationDuration = (4 + Math.random() * 4) + 's';
      h.style.animationDelay = (Math.random() * 1.8) + 's';
      box.appendChild(h);
    }
    setTimeout(function () { box.innerHTML = ''; }, 10500);
  }

  /* ---------- PDF (imprimir -> Guardar como PDF) ---------- */
  function buildPrintSheet() {
    var sheet = $('#printSheet');
    sheet.innerHTML = '';

    var head = document.createElement('div');
    head.className = 'p-head';
    var h1 = document.createElement('h1'); h1.textContent = CONFIG.titulo;
    var sub = document.createElement('p'); sub.textContent = CONFIG.subtitulo;
    head.appendChild(h1); head.appendChild(sub);
    sheet.appendChild(head);

    var grid = document.createElement('div');
    grid.className = 'p-grid';
    grid.style.setProperty('--cols', cols);
    for (var r = 0; r < rows; r++) {
      for (var c = 0; c < cols; c++) {
        var cell = cells[r][c];
        var d = document.createElement('div');
        d.className = 'p-cell' + (cell ? '' : ' empty');
        if (cell) {
          d.textContent = cell.ans;
          if (cell.num) {
            var i = document.createElement('i');
            i.textContent = cell.num;
            d.appendChild(i);
          }
        }
        grid.appendChild(d);
      }
    }
    sheet.appendChild(grid);

    var clues = document.createElement('div');
    clues.className = 'p-clues';
    ['A', 'D'].forEach(function (dir) {
      var col = document.createElement('div');
      var h2 = document.createElement('h2');
      h2.textContent = dir === 'A' ? 'Horizontales' : 'Verticales';
      col.appendChild(h2);
      orderedWords.filter(function (w) { return w.dir === dir; }).forEach(function (w) {
        var p = document.createElement('p');
        var b = document.createElement('b'); b.textContent = w.num + '. ';
        p.appendChild(b);
        p.appendChild(document.createTextNode(w.clue + ' — ' + w.answer));
        col.appendChild(p);
      });
      clues.appendChild(col);
    });
    sheet.appendChild(clues);

    var msg = document.createElement('div');
    msg.className = 'p-msg';
    var mh = document.createElement('h2'); mh.textContent = CONFIG.tituloFinal;
    msg.appendChild(mh);
    CONFIG.mensajeFinal.forEach(function (t) {
      var p = document.createElement('p'); p.textContent = t; msg.appendChild(p);
    });
    var sig = document.createElement('p'); sig.className = 'sig'; sig.textContent = CONFIG.firma;
    msg.appendChild(sig);
    sheet.appendChild(msg);
  }

  function savePdf() {
    if (!state.done) return;
    buildPrintSheet();
    var old = document.title;
    document.title = CONFIG.nombreArchivo || CONFIG.titulo;
    closeModal();
    setStatus('En la ventana que se abre, elige «Guardar como PDF» como destino 📄');
    setTimeout(function () {
      window.print();
      document.title = old;
    }, 150);
  }

  /* ---------- Guardado local ---------- */
  function persist() {
    try {
      var data = { cells: {}, done: state.done };
      allCells().forEach(function (c) {
        if (c.input.value) data.cells[c.r + ',' + c.c] = c.input.value;
      });
      localStorage.setItem(KEY, JSON.stringify(data));
    } catch (e) { /* sin almacenamiento: no pasa nada */ }
  }

  function restore() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return;
      var data = JSON.parse(raw);
      allCells().forEach(function (c) {
        var v = data.cells && data.cells[c.r + ',' + c.c];
        if (v) c.input.value = norm(v).slice(0, 1);
      });
      if (data.done && isSolved()) {
        state.done = true;
        allCells().forEach(function (c) { c.el.classList.add('ok'); });
        $('#btnPdf').disabled = false;
        $('#btnPdf').title = '';
        $('#btnMsg').hidden = false;
      }
    } catch (e) { /* noop */ }
  }

  function reset() {
    if (!window.confirm('¿Seguro que quieres borrar todo y empezar de nuevo?')) return;
    allCells().forEach(function (c) { c.input.value = ''; c.el.classList.remove('ok', 'bad'); });
    state.done = false;
    $('#btnPdf').disabled = true;
    $('#btnPdf').title = 'Se activa al completar el crucigrama';
    $('#btnMsg').hidden = true;
    setStatus('');
    persist();
    refreshDoneClues();
    goToWord(orderedWords[0]);
  }

  /* ---------- Botones ---------- */
  $('#btnCheck').addEventListener('click', check);
  $('#btnPdf').addEventListener('click', savePdf);
  $('#btnMsg').addEventListener('click', openModal);
  $('#btnReset').addEventListener('click', reset);
  $('#modalPdf').addEventListener('click', savePdf);
  $('#modalClose').addEventListener('click', closeModal);
  $('#modal').addEventListener('click', function (e) { if (e.target === this) closeModal(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeModal(); });

  /* ---------- Fotos laterales (estilo anuncios) ---------- */
  (function renderAds() {
    if (typeof FOTOS === 'undefined') return;
    var half = Math.ceil(FOTOS.length / 2);
    FOTOS.forEach(function (f, i) {
      var ad = document.createElement('figure');
      ad.className = 'ad';
      var tag = document.createElement('span');
      tag.className = 'ad-tag';
      tag.textContent = 'Publicidad';
      var img = document.createElement('img');
      img.src = f.src;
      img.alt = '';
      img.loading = 'lazy';
      img.addEventListener('error', function () { ad.classList.add('missing'); });
      var cap = document.createElement('figcaption');
      cap.textContent = f.texto || '';
      ad.appendChild(tag); ad.appendChild(img); ad.appendChild(cap);
      $(i < half ? '#adsLeft' : '#adsRight').appendChild(ad);
    });
  })();

  /* ---------- Inicio ---------- */
  restore();
  refreshDoneClues();
  select(orderedWords[0].cells[0], orderedWords[0].dir, false);
})();
