(function () {
  const style = document.createElement('style');
  style.textContent = `
    #blockView { background: linear-gradient(180deg,#c98a45,#a36327); padding:6px; justify-content:flex-start; gap:6px; touch-action:none; overscroll-behavior:contain; }
    .bc-hud { display:flex; justify-content:space-between; align-items:center; width:100%; max-width:360px; gap:6px; }
    .bc-score-box { background:#14532d; border:2px solid #facc15; color:#fef08a; padding:5px 14px; border-radius:10px; font-weight:900; font-size:13px; min-width:70px; }
    .bc-info { background:#00000044; color:#fff7ed; padding:4px 10px; border-radius:10px; font-size:11px; font-weight:bold; border:1px solid #fde68a55; }
    .bc-combo-bar { width:100%; max-width:360px; display:flex; align-items:center; justify-content:space-between; background:#78350faa; border:1px solid #fde68a55; border-radius:10px; padding:4px 10px; font-size:12px; color:#fef3c7; font-weight:bold; }
    .bc-combo-fill { flex:1; height:8px; background:#451a03; border-radius:99px; margin:0 8px; overflow:hidden; }
    #bcComboProgress { height:100%; width:0%; background:linear-gradient(90deg,#facc15,#4ade80); transition:width 0.2s; }
    .bc-grid-wrap { position:relative; width:100%; max-width:344px; touch-action:none; }
    .bc-grid { display:grid; grid-template-columns:repeat(8,1fr); gap:3px; width:100%; aspect-ratio:1/1; background:#5c3317; padding:5px; border-radius:12px; border:3px solid #d97706; direction:ltr; touch-action:none; }
    .bc-cell { background:#3e1f0b; border-radius:5px; display:flex; align-items:center; justify-content:center; box-shadow:inset 0 2px 4px #00000088; }
    .bc-cell.has-block { box-shadow:inset 0 2px 3px #ffffff66, 0 0 6px #38bdf866; }
    .bc-cell.preview-ok { background:#14532d; box-shadow:inset 0 0 0 2px #4ade80; }
    .bc-cell.preview-bad { background:#450a0a; box-shadow:inset 0 0 0 2px #ef4444; }
    .bc-block { width:100%; height:100%; border-radius:5px; background:linear-gradient(135deg,#a5f3fc,#60a5fa,#c084fc); border:1px solid #ffffff99; }
    .bc-skin-0 .bc-block, .bc-skin-0 .bc-ghost-cell, .bc-skin-0 
    .bc-piece.bc-col-0 .bc-piece-cell, .bc-drag-ghost.bc-col-0 .bc-ghost-cell { background: linear-gradient(135deg,#a5f3fc,#60a5fa,#c084fc); }
    .bc-piece.bc-col-1 .bc-piece-cell, .bc-drag-ghost.bc-col-1 .bc-ghost-cell { background: linear-gradient(135deg,#fef08a,#f59e0b,#b45309); }
    .bc-piece.bc-col-2 .bc-piece-cell, .bc-drag-ghost.bc-col-2 .bc-ghost-cell { background: linear-gradient(135deg,#bbf7d0,#22c55e,#15803d); }
    .bc-piece.bc-col-3 .bc-piece-cell, .bc-drag-ghost.bc-col-3 .bc-ghost-cell { background: linear-gradient(135deg,#fecdd3,#f43f5e,#9f1239); }
    .bc-piece.bc-col-4 .bc-piece-cell, .bc-drag-ghost.bc-col-4 .bc-ghost-cell { background: linear-gradient(135deg,#e9d5ff,#a855f7,#581c87); }
    .bc-piece.bc-col-5 .bc-piece-cell, .bc-drag-ghost.bc-col-5 .bc-ghost-cell { background: linear-gradient(135deg,#fde68a,#f97316,#9a3412); }
    .bc-piece-cell { background:linear-gradient(135deg,#a5f3fc,#60a5fa,#c084fc); }
    .bc-skin-1 .bc-block, .bc-skin-1 .bc-ghost-cell, .bc-skin-1 .bc-piece-cell { background:linear-gradient(135deg,#fef08a,#f59e0b,#b45309); }
    .bc-skin-2 .bc-block, .bc-skin-2 .bc-ghost-cell, .bc-skin-2 .bc-piece-cell { background:linear-gradient(135deg,#bbf7d0,#22c55e,#15803d); }
    .bc-skin-3 .bc-block, .bc-skin-3 .bc-ghost-cell, .bc-skin-3 .bc-piece-cell { background:linear-gradient(135deg,#fecdd3,#f43f5e,#9f1239); }
    .bc-skin-4 .bc-block, .bc-skin-4 .bc-ghost-cell, .bc-skin-4 .bc-piece-cell { background:linear-gradient(135deg,#e9d5ff,#a855f7,#581c87); }
    .bc-skin-5 .bc-block, .bc-skin-5 .bc-ghost-cell, .bc-skin-5 .bc-piece-cell { background:linear-gradient(135deg,#fed7aa,#fb923c,#c2410c); }
    .bc-tray { display:flex; justify-content:space-around; align-items:center; width:100%; max-width:360px; min-height:92px; background:#78350f99; border:2px solid #d97706; border-radius:14px; padding:6px; gap:6px; touch-action:none; }
    .bc-piece { display:grid; gap:2px; padding:7px; border-radius:12px; background:#00000033; cursor:grab; border:2px solid transparent; touch-action:none; user-select:none; }
    .bc-piece.dragging { opacity:0.2; border-color:#fef08a; }
    .bc-piece-cell { width:13px; height:13px; border-radius:4px; border:1px solid #ffffff88; pointer-events:none; }
    .bc-actions { display:flex; gap:8px; width:100%; max-width:360px; justify-content:center; }
    .bc-btn { flex:1; padding:7px; border-radius:10px; background:#451a03; color:#fde68a; font-weight:bold; font-size:12px; border:1px solid #d97706; cursor:pointer; }
    .bc-gameover { position:absolute; inset:0; background:#000000cc; z-index:50; display:none; align-items:center; justify-content:center; padding:13px; border-radius:12px; }
    .bc-gameover.open { display:flex; }
    .bc-gameover-box { background:#451a03; border:2px solid #facc15; border-radius:13px; padding:18px; text-align:center; max-width:280px; width:100%; }
    .bc-gameover-box h3 { margin:0 0 8px; color:#facc15; }
    .bc-gameover-box button { margin-top:12px; width:100%; padding:10px; border-radius:10px; border:none; background:linear-gradient(90deg,#16a34a,#22c55e); color:#fff; font-weight:900; }
    .bc-drag-ghost { position:fixed; z-index:9999; pointer-events:none; display:grid; transform:translate(-50%,-50%); filter:drop-shadow(0 12px 14px rgba(0,0,0,0.65)); }
    .bc-ghost-cell { border-radius:6px; border:2px solid rgba(255,255,255,0.85); box-shadow:inset 0 2px 4px rgba(255,255,255,0.4); }
    .nav button { font-size:10px !important; padding:7px 0 !important; }
  `;
  document.head.appendChild(style);
  const tg = window.Telegram && window.Telegram.WebApp ? window.Telegram.WebApp : null;
  if (tg && tg.disableVerticalSwipes) { try { tg.disableVerticalSwipes(); } catch (e) {} }
  const nav = document.querySelector('.nav');
  const navBtn = document.createElement('button');
  navBtn.id = 'navBlock'; navBtn.innerText = '🧩 كراش'; nav.appendChild(navBtn);
  const content = document.querySelector('.content');
  const view = document.createElement('div');
  view.id = 'blockView'; view.className = 'view bc-skin-0';
  view.innerHTML = `
    <div class="bc-hud">
      <div class="bc-score-box" id="bcScore">0</div>
      <div class="bc-info" id="bcLevelInfo">المستوى 1 • +2 XP</div>
    </div>
    <div class="bc-combo-bar">
      <span>🔥 كومبو <b id="bcCombo">0</b></span>
      <div class="bc-combo-fill"><div id="bcComboProgress"></div></div>
      <span>أفضل: <b id="bcBest">0</b></span>
    </div>
    <div class="bc-grid-wrap">
      <div class="bc-grid" id="bcGrid"></div>
      <div class="bc-gameover" id="bcGameOver">
        <div class="bc-gameover-box">
          <h3>انتهت المساحة!</h3>
          <p style="font-size:12px;color:#fde68a;margin:0">أعد اللوحة وحاول تفرغ الشاشة لرفع المستوى وأخذ +2 XP</p>
          <button id="bcRetryBtn">إعادة المحاولة</button>
        </div>
      </div>
    </div>
    <div class="bc-tray" id="bcTray"></div>
    <div class="bc-actions">
      <button class="bc-btn" id="bcResetBtn">🔄 إعادة اللوحة</button>
      <button class="bc-btn" id="bcClearBtn">🧹 تفريغ (تجربة)</button>
    </div>
  `;
  content.appendChild(view);
  if (typeof views !== 'undefined') views.block = view;
  if (typeof navBtns !== 'undefined') navBtns.block = navBtn;
  navBtn.onclick = () => {
    if (typeof switchView === 'function') switchView('block');
    else { document.querySelectorAll('.view').forEach(v => v.classList.remove('active')); view.classList.add('active'); }
  };
  const KEY = 'cf_block_v1';
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) {}
  let level = Number(saved.level) || 1;
  let score = Number(saved.score) || 0;
  let best = Number(saved.best) || 0;
  let grid = Array(64).fill(0);
  let tray = [];
  let combo = 0;
  const SHAPES = [
  [[0,0]],
  [[0,0],[0,1]], [[0,0],[1,0]],
  [[0,0],[0,1],[1,0],[1,1]],
  [[0,0],[0,1],[0,2]], [[0,0],[1,0],[2,0]],
  [[0,0],[0,1],[0,2],[0,3]], [[0,0],[1,0],[2,0],[3,0]],
  [[0,0],[0,1],[0,2],[0,3],[0,4]], [[0,0],[1,0],[2,0],[3,0],[4,0]],
  [[0,0],[0,1],[0,2],[0,3],[0,4],[0,5]], [[0,0],[1,0],[2,0],[3,0],[4,0],[5,0]],
  [[0,0],[0,1],[0,2],[1,0],[1,1],[1,2]], [[0,0],[1,0],[2,0],[0,1],[1,1],[2,1]],
  [[0,0],[0,1],[0,2],[1,0],[1,1],[1,2],[2,0],[2,1],[2,2]],
  [[0,0],[1,0],[2,0],[3,0],[0,1],[1,1],[2,1],[3,1]],
  [[0,0],[0,1],[0,2],[1,0]], [[0,0],[0,1],[0,2],[1,2]],
  [[0,0],[1,0],[2,0],[2,1]], [[0,0],[1,0],[2,0],[0,1]],
  [[0,0],[0,1],[1,1],[2,1],[2,2]], [[0,0],[0,1],[1,0],[2,0],[2,1]],
  [[0,0],[0,1],[0,2],[1,1],[2,1]], [[0,1],[1,0],[1,1],[1,2]],
  [[0,0],[0,1],[1,1],[1,2]], [[0,1],[0,2],[1,0],[1,1]],
  [[0,0],[0,1],[0,2],[0,3],[1,0]], [[0,0],[0,1],[0,2],[0,3],[1,3]],
  [[0,0],[0,1],[0,2],[0,3],[1,1],[1,2]],
  [[0,0],[1,0],[1,1],[1,2],[2,2]], [[0,2],[1,1],[1,2],[2,0],[2,1]],
  [[0,0],[0,1],[0,2],[1,0],[1,2]], [[0,0],[0,2],[1,0],[1,1],[1,2]],
  [[0,0],[0,1],[1,0],[1,1],[2,0],[2,1]], [[0,0],[0,1],[0,2],[1,0],[1,1],[1,2]],
  [[0,0],[0,1],[0,2],[0,3],[0,4],[1,0]], [[0,0],[0,1],[0,2],[0,3],[0,4],[1,4]],
  [[0,0],[0,1],[0,2],[1,1]], [[0,0],[0,1],[0,2],[1,0],[1,1],[1,2],[2,1]]
];
  const gridEl = document.getElementById('bcGrid');
  const trayEl = document.getElementById('bcTray');
  const scoreEl = document.getElementById('bcScore');
  const levelInfoEl = document.getElementById('bcLevelInfo');
  const comboEl = document.getElementById('bcCombo');
  const comboBar = document.getElementById('bcComboProgress');
  const bestEl = document.getElementById('bcBest');
  const goEl = document.getElementById('bcGameOver');
  function getSkin() { return (level - 1) % 6; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify({ level, score, best })); } catch (e) {} }
  function randomPiece() { return { cells: SHAPES[Math.floor(Math.random() * SHAPES.length)], color: Math.floor(Math.random() * 6) }; }
  function refillTray() { tray = [randomPiece(), randomPiece(), randomPiece()]; }
  function canFit(piece, row, col) {
    for (const [dr, dc] of piece.cells) {
      const r = row + dr, c = col + dc;
      if (r < 0 || r >= 8 || c < 0 || c >= 8) return false;
      if (grid[r * 8 + c]) return false;
    }
    return true;
  }
  function anyMovePossible() {
    for (const p of tray) {
      if (!p) continue;
      for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) if (canFit(p, r, c)) return true;
    }
    return false;
  }
  let previewCells = [];
  function clearPreview() {
    previewCells.forEach(idx => { const el = gridEl.children[idx]; if (el) el.classList.remove('preview-ok', 'preview-bad'); });
    previewCells = [];
  }
  function render() {
    const isActive = view.classList.contains('active');
    view.className = 'view bc-skin-' + getSkin() + (isActive ? ' active' : '');
    scoreEl.innerText = score; bestEl.innerText = best;
    comboEl.innerText = combo; comboBar.style.width = Math.min(100, combo * 12) + '%';
    levelInfoEl.innerText = 'المستوى ' + level + ' • +2 XP';
    gridEl.innerHTML = '';
    for (let i = 0; i < 64; i++) {
      const cell = document.createElement('div');
      cell.className = 'bc-cell' + (grid[i] ? ' has-block' : '');
      if (grid[i]) { const b = document.createElement('div'); b.className = 'bc-block'; cell.appendChild(b); }
      gridEl.appendChild(cell);
    }
    trayEl.innerHTML = '';
    tray.forEach((p, idx) => {
      if (!p) return;
      const wrap = document.createElement('div'); wrap.className = 'bc-piece bc-col-' + (typeof p.color === 'number' ? p.color : 0);
      let maxR = 0, maxC = 0;
      p.cells.forEach(([r, c]) => { if (r > maxR) maxR = r; if (c > maxC) maxC = c; });
      wrap.style.gridTemplateColumns = 'repeat(' + (maxC + 1) + ', 13px)';
      for (let r = 0; r <= maxR; r++) {
        for (let c = 0; c <= maxC; c++) {
          const has = p.cells.some(([pr, pc]) => pr === r && pc === c);
          const div = document.createElement('div');
          if (has) div.className = 'bc-piece-cell';
          wrap.appendChild(div);
        }
      }
      bindDragEvents(wrap, idx, p);
      trayEl.appendChild(wrap);
    });
    if (score > best) best = score;
  }
  function clearLines() {
    const toClear = new Set();
    for (let r = 0; r < 8; r++) {
      let full = true;
      for (let c = 0; c < 8; c++) if (!grid[r * 8 + c]) { full = false; break; }
      if (full) for (let c = 0; c < 8; c++) toClear.add(r * 8 + c);
    }
    for (let c = 0; c < 8; c++) {
      let full = true;
      for (let r = 0; r < 8; r++) if (!grid[r * 8 + c]) { full = false; break; }
      if (full) for (let r = 0; r < 8; r++) toClear.add(r * 8 + c);
    }
    if (toClear.size > 0) {
      toClear.forEach(i => grid[i] = 0);
      combo += 1; score += toClear.size * 20 * combo; return true;
    }
    return false;
  }
  function addXpSafe(amount) { if (typeof addXp === 'function') addXp(amount); }
  function placePiece(idx, row, col) {
    const piece = tray[idx];
    if (!piece || !canFit(piece, row, col)) return false;
    piece.cells.forEach(([dr, dc]) => { grid[(row + dr) * 8 + (col + dc)] = 1; });
    score += piece.cells.length * 10;
    tray[idx] = null;
    const cleared = clearLines();
    const isEmpty = grid.every(v => v === 0);
    if (cleared && isEmpty) {
      level += 1; score += 500; combo += 1; addXpSafe(2);
      if (typeof showFloating === 'function') showFloating(window.innerWidth / 2, window.innerHeight / 2, 'مستوى ' + level + ' +2 XP', '#fef08a');
      else if (typeof showToast === 'function') showToast('مبروك المستوى ' + level + '! +2 XP');
      refillTray();
    } else {
      if (tray.every(p => p === null)) refillTray();
      if (!anyMovePossible()) goEl.classList.add('open');
    }
    if (score > best) best = score;
    save(); render(); return true;
  }
  let dragState = null;
  let lastTouchTs = 0;
  function getGridMetrics() {
    const c0 = gridEl.children[0].getBoundingClientRect();
    const c7 = gridEl.children[7].getBoundingClientRect();
    const c56 = gridEl.children[56].getBoundingClientRect();
    return { originX: c0.left, originY: c0.top, stepX: (c7.left - c0.left) / 7 || c0.width, stepY: (c56.top - c0.top) / 7 || c0.height, cellW: c0.width, cellH: c0.height, gridRect: gridEl.getBoundingClientRect() };
  }
  function createGhost(piece, maxR, maxC, metrics) {
    const ghost = document.createElement('div');
    ghost.className = 'bc-drag-ghost bc-col-' + (typeof piece.color === 'number' ? piece.color : 0);
    ghost.style.gridTemplateColumns = 'repeat(' + (maxC + 1) + ', ' + metrics.cellW + 'px)';
    ghost.style.gridAutoRows = metrics.cellH + 'px';
    ghost.style.gap = Math.max(0, metrics.stepX - metrics.cellW) + 'px';
    for (let r = 0; r <= maxR; r++) for (let c = 0; c <= maxC; c++) {
      const d = document.createElement('div');
      if (piece.cells.some(([pr, pc]) => pr === r && pc === c)) d.className = 'bc-ghost-cell';
      ghost.appendChild(d);
    }
    return ghost;
  }
  function computePlacement(clientX, clientY, piece, maxR, maxC, metrics) {
    const LIFT = 58;
    const cx = clientX, cy = clientY - LIFT;
    const ghostLeft = cx - ((maxC + 1) * metrics.stepX) / 2;
    const ghostTop = cy - ((maxR + 1) * metrics.stepY) / 2;
    const col = Math.round((ghostLeft - metrics.originX) / metrics.stepX);
    const row = Math.round((ghostTop - metrics.originY) / metrics.stepY);
    const g = metrics.gridRect;
    const nearGrid = cx >= g.left - 40 && cx <= g.right + 40 && cy >= g.top - 60 && cy <= g.bottom + 80;
    return { row, col, nearGrid };
  }
  function showPreview(piece, row, col, nearGrid) {
    clearPreview(); if (!nearGrid) return;
    const inBounds = []; let validInside = true;
    for (const [dr, dc] of piece.cells) {
      const r = row + dr, c = col + dc;
      if (r >= 0 && r < 8 && c >= 0 && c < 8) inBounds.push(r * 8 + c); else validInside = false;
    }
    const fits = validInside && canFit(piece, row, col);
    inBounds.forEach(idx => {
      const el = gridEl.children[idx]; if (!el) return;
      if (fits && !el.classList.contains('has-block')) { el.classList.add('preview-ok'); previewCells.push(idx); }
      else if (!fits) { el.classList.add('preview-bad'); previewCells.push(idx); }
    });
  }
  function updateGhostPos(ghost, cx, cy) { ghost.style.left = cx + 'px'; ghost.style.top = (cy - 58) + 'px'; }
  function startDrag(idx, clientX, clientY) {
    const piece = tray[idx]; if (!piece || dragState) return;
    const metrics = getGridMetrics();
    let maxR = 0, maxC = 0;
    piece.cells.forEach(([r, c]) => { if (r > maxR) maxR = r; if (c > maxC) maxC = c; });
    const ghost = createGhost(piece, maxR, maxC, metrics);
    document.body.appendChild(ghost);
    updateGhostPos(ghost, clientX, clientY);
    const piecesEls = trayEl.querySelectorAll('.bc-piece');
    if (piecesEls[idx]) piecesEls[idx].classList.add('dragging');
    if (content) content.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    if (tg && tg.HapticFeedback) { try { tg.HapticFeedback.impactOccurred('light'); } catch (e) {} }
    dragState = { idx, piece, ghost, maxR, maxC, metrics, lastRow: 0, lastCol: 0, lastNearGrid: false };
    const pos = computePlacement(clientX, clientY, piece, maxR, maxC, metrics);
    dragState.lastRow = pos.row; dragState.lastCol = pos.col; dragState.lastNearGrid = pos.nearGrid;
    showPreview(piece, pos.row, pos.col, pos.nearGrid);
  }
  function moveDrag(clientX, clientY) {
    if (!dragState) return;
    const { piece, ghost, maxR, maxC, metrics } = dragState;
    updateGhostPos(ghost, clientX, clientY);
    const pos = computePlacement(clientX, clientY, piece, maxR, maxC, metrics);
    dragState.lastRow = pos.row; dragState.lastCol = pos.col; dragState.lastNearGrid = pos.nearGrid;
    showPreview(piece, pos.row, pos.col, pos.nearGrid);
  }
  function endDrag() {
    if (!dragState) return;
    const { idx, piece, ghost, lastRow, lastCol, lastNearGrid } = dragState;
    if (ghost && ghost.parentNode) ghost.parentNode.removeChild(ghost);
    clearPreview(); dragState = null;
    if (content) content.style.overflow = '';
    document.body.style.overflow = '';
    if (lastNearGrid && canFit(piece, lastRow, lastCol)) placePiece(idx, lastRow, lastCol);
    else render();
  }
  function bindDragEvents(el, idx, piece) {
    let activeTouchId = null;
    function onTouchMove(e) {
      if (!dragState) return; e.preventDefault(); e.stopPropagation();
      for (let i = 0; i < e.touches.length; i++) if (e.touches[i].identifier === activeTouchId) { moveDrag(e.touches[i].clientX, e.touches[i].clientY); break; }
    }
    function onTouchEnd(e) {
      e.preventDefault(); e.stopPropagation();
      document.removeEventListener('touchmove', onTouchMove, { passive: false });
      document.removeEventListener('touchend', onTouchEnd, { passive: false });
      document.removeEventListener('touchcancel', onTouchEnd, { passive: false });
      activeTouchId = null; endDrag();
    }
    el.addEventListener('touchstart', (e) => {
      if (e.touches.length > 1 || dragState) return;
      e.preventDefault(); e.stopPropagation();
      lastTouchTs = Date.now();
      const t = e.touches[0]; activeTouchId = t.identifier;
      startDrag(idx, t.clientX, t.clientY);
      document.addEventListener('touchmove', onTouchMove, { passive: false });
      document.addEventListener('touchend', onTouchEnd, { passive: false });
      document.addEventListener('touchcancel', onTouchEnd, { passive: false });
    }, { passive: false });
    el.addEventListener('mousedown', (e) => {
      if (dragState || Date.now() - lastTouchTs < 700) return;
      e.preventDefault(); startDrag(idx, e.clientX, e.clientY);
      function onMouseMove(ev) { ev.preventDefault(); moveDrag(ev.clientX, ev.clientY); }
      function onMouseUp() { window.removeEventListener('mousemove', onMouseMove); window.removeEventListener('mouseup', onMouseUp); endDrag(); }
      window.addEventListener('mousemove', onMouseMove);
      window.addEventListener('mouseup', onMouseUp);
    });
  }
  function resetBoard(keepLevel) {
    grid = Array(64).fill(0); combo = 0; if (!keepLevel) score = 0;
    refillTray(); goEl.classList.remove('open'); save(); render();
  }
  document.getElementById('bcResetBtn').onclick = () => resetBoard(true);
  document.getElementById('bcClearBtn').onclick = () => {
    grid = Array(64).fill(0); level += 1; addXpSafe(2);
    if (typeof showToast === 'function') showToast('تفريغ تجريبي: +2 XP');
    refillTray(); save(); render();
  };
  document.getElementById('bcRetryBtn').onclick = () => resetBoard(true);
  view.addEventListener('touchmove', (e) => { if (dragState || e.target.closest('.bc-tray') || e.target.closest('.bc-grid-wrap')) e.preventDefault(); }, { passive: false });
  refillTray(); render();
})();
