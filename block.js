(function () {
  const style = document.createElement('style');
  style.textContent = `
    #blockView {
      background: linear-gradient(180deg, #c98a45, #a36327);
      padding: 6px; justify-content: flex-start; gap: 6px;
    }
    .bc-hud {
      display: flex; justify-content: space-between; align-items: center;
      width: 100%; max-width: 360px; gap: 6px;
    }
    .bc-score-box {
      background: #14532d; border: 2px solid #facc15; color: #fef08a;
      padding: 5px 14px; border-radius: 10px; font-weight: 900; font-size: 16px;
      min-width: 70px; box-shadow: inset 0 2px 6px #00000066;
    }
    .bc-info {
      background: #00000044; color: #fff7ed; padding: 4px 10px;
      border-radius: 10px; font-size: 11px; font-weight: bold;
      border: 1px solid #fde68a55;
    }
    .bc-combo-bar {
      width: 100%; max-width: 360px; display: flex; align-items: center;
      justify-content: space-between; background: #78350faa;
      border: 1px solid #fde68a55; border-radius: 10px;
      padding: 4px 10px; font-size: 12px; color: #fef3c7; font-weight: bold;
    }
    .bc-combo-fill {
      flex: 1; height: 8px; background: #451a03; border-radius: 99px;
      margin: 0 8px; overflow: hidden;
    }
    #bcComboProgress {
      height: 100%; width: 0%; background: linear-gradient(90deg,#facc15,#4ade80);
      transition: width 0.2s;
    }
    .bc-grid {
      display: grid; grid-template-columns: repeat(8, 1fr);
      gap: 3px; width: 100%; max-width: 344px; aspect-ratio: 1/1;
      background: #5c3317; padding: 5px; border-radius: 12px;
      border: 3px solid #d97706; box-shadow: 0 6px 20px #00000066;
      direction: ltr;
    }
    .bc-cell {
      background: #3e1f0b; border-radius: 5px; display: flex;
      align-items: center; justify-content: center; cursor: pointer;
      box-shadow: inset 0 2px 4px #00000088;
    }
    .bc-cell.has-block { box-shadow: inset 0 2px 3px #ffffff66, 0 0 6px #38bdf866; }
    .bc-cell.selected-target { outline: 2px dashed #fef08a; }
    .bc-block {
      width: 100%; height: 100%; border-radius: 5px;
      background: linear-gradient(135deg, #a5f3fc, #60a5fa, #c084fc);
      border: 1px solid #ffffff99;
    }
    .bc-skin-0 .bc-block { background: linear-gradient(135deg,#a5f3fc,#60a5fa,#c084fc); }
    .bc-skin-1 .bc-block { background: linear-gradient(135deg,#fef08a,#f59e0b,#b45309); }
    .bc-skin-2 .bc-block { background: linear-gradient(135deg,#bbf7d0,#22c55e,#15803d); }
    .bc-skin-3 .bc-block { background: linear-gradient(135deg,#fecdd3,#f43f5e,#9f1239); }
    .bc-skin-4 .bc-block { background: linear-gradient(135deg,#e9d5ff,#a855f7,#581c87); }
    .bc-skin-5 .bc-block { background: linear-gradient(135deg,#fed7aa,#fb923c,#c2410c); }

    .bc-tray {
      display: flex; justify-content: space-around; align-items: center;
      width: 100%; max-width: 360px; min-height: 84px;
      background: #78350f99; border: 2px solid #d97706; border-radius: 14px;
      padding: 6px; gap: 6px;
    }
    .bc-piece {
      display: grid; gap: 2px; padding: 6px; border-radius: 10px;
      background: #00000033; cursor: pointer; border: 2px solid transparent;
    }
    .bc-piece.selected {
      border-color: #fef08a; background: #facc1522;
      transform: scale(1.06); box-shadow: 0 0 12px #facc15aa;
    }
    .bc-piece-cell {
      width: 15px; height: 15px; border-radius: 3px;
      background: linear-gradient(135deg,#a5f3fc,#60a5fa,#c084fc);
      border: 1px solid #ffffff88;
    }
    .bc-skin-1 .bc-piece-cell { background: linear-gradient(135deg,#fef08a,#f59e0b,#b45309); }
    .bc-skin-2 .bc-piece-cell { background: linear-gradient(135deg,#bbf7d0,#22c55e,#15803d); }
    .bc-skin-3 .bc-piece-cell { background: linear-gradient(135deg,#fecdd3,#f43f5e,#9f1239); }
    .bc-skin-4 .bc-piece-cell { background: linear-gradient(135deg,#e9d5ff,#a855f7,#581c87); }
    .bc-skin-5 .bc-piece-cell { background: linear-gradient(135deg,#fed7aa,#fb923c,#c2410c); }

    .bc-actions {
      display: flex; gap: 8px; width: 100%; max-width: 360px; justify-content: center;
    }
    .bc-btn {
      flex: 1; padding: 7px; border-radius: 10px; border: none;
      background: #451a03; color: #fde68a; font-weight: bold; font-size: 12px;
      border: 1px solid #d97706;
    }
    .bc-gameover {
      position: absolute; inset: 0; background: #000000cc; z-index: 50;
      display: none; align-items: center; justify-content: center; padding: 16px;
    }
    .bc-gameover.open { display: flex; }
    .bc-gameover-box {
      background: #451a03; border: 2px solid #facc15; border-radius: 16px;
      padding: 18px; text-align: center; max-width: 280px; width: 100%;
    }
    .bc-gameover-box h3 { margin: 0 0 8px; color: #facc15; }
    .bc-gameover-box button {
      margin-top: 12px; width: 100%; padding: 10px; border-radius: 10px;
      border: none; background: linear-gradient(90deg,#16a34a,#22c55e);
      color: #fff; font-weight: 900;
    }
    .nav button { font-size: 10px !important; padding: 7px 0 !important; }
  `;
  document.head.appendChild(style);

  const nav = document.querySelector('.nav');
  const navBtn = document.createElement('button');
  navBtn.id = 'navBlock';
  navBtn.innerText = '🧩 كراش';
  nav.appendChild(navBtn);

  const content = document.querySelector('.content');
  const view = document.createElement('div');
  view.id = 'blockView';
  view.className = 'view bc-skin-0';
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
    <div class="bc-grid" id="bcGrid"></div>
    <div class="bc-tray" id="bcTray"></div>
    <div class="bc-actions">
      <button class="bc-btn" id="bcResetBtn">🔄 إعادة اللوحة</button>
      <button class="bc-btn" id="bcClearBtn">🧹 تفريغ (تجربة)</button>
    </div>
    <div class="bc-gameover" id="bcGameOver">
      <div class="bc-gameover-box">
        <h3>انتهت المساحة!</h3>
        <p style="font-size:12px;color:#fde68a;margin:0">أعد اللوحة وحاول تفرغ الشاشة لرفع المستوى وأخذ +2 XP</p>
        <button id="bcRetryBtn">إعادة المحاولة</button>
      </div>
    </div>
  `;
  content.appendChild(view);

  // ربط التبويب مع نظام التطبيق
  if (typeof views !== 'undefined') views.block = view;
  if (typeof navBtns !== 'undefined') navBtns.block = navBtn;
  navBtn.onclick = () => {
    if (typeof switchView === 'function') switchView('block');
    else {
      document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
      view.classList.add('active');
    }
  };

  // الحالة
  const KEY = 'cf_block_v1';
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) {}
  let level = Number(saved.level) || 1;
  let score = Number(saved.score) || 0;
  let best = Number(saved.best) || 0;
  let grid = Array(64).fill(0);
  let tray = [];
  let selectedIdx = -1;
  let combo = 0;

  const SHAPES = [
    [[0,0]],
    [[0,0],[0,1]], [[0,0],[1,0]],
    [[0,0],[0,1],[0,2]], [[0,0],[1,0],[2,0]],
    [[0,0],[0,1],[0,2],[0,3]], [[0,0],[1,0],[2,0],[3,0]],
    [[0,0],[0,1],[1,0],[1,1]],
    [[0,0],[0,1],[0,2],[1,0],[1,1],[1,2]],
    [[0,0],[1,0],[2,0],[0,1],[1,1],[2,1]],
    [[0,0],[1,0],[2,0],[2,1]],
    [[0,0],[0,1],[1,1],[1,2]],
    [[0,0],[0,1],[0,2],[1,1]],
    [[0,0],[0,1],[1,2],[1,3]],
    [[0,0],[1,0],[1,1],[2,1]]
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

  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify({ level, score, best }));
    } catch (e) {}
  }

  function randomPiece() {
    const shape = SHAPES[Math.floor(Math.random() * SHAPES.length)];
    return { cells: shape };
  }

  function refillTray() {
    tray = [randomPiece(), randomPiece(), randomPiece()];
    selectedIdx = -1;
  }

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
      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
          if (canFit(p, r, c)) return true;
        }
      }
    }
    return false;
  }

  function render() {
    view.className = 'view bc-skin-' + getSkin() + (view.classList.contains('active') ? ' active' : '');
    scoreEl.innerText = score;
    bestEl.innerText = best;
    comboEl.innerText = combo;
    comboBar.style.width = Math.min(100, combo * 12) + '%';
    levelInfoEl.innerText = 'المستوى ' + level + ' • +2 XP';

    gridEl.innerHTML = '';
    for (let i = 0; i < 64; i++) {
      const cell = document.createElement('div');
      cell.className = 'bc-cell' + (grid[i] ? ' has-block' : '');
      if (grid[i]) {
        const b = document.createElement('div');
        b.className = 'bc-block';
        cell.appendChild(b);
      }
      const r = Math.floor(i / 8), c = i % 8;
      cell.onclick = () => tryPlace(r, c);
      gridEl.appendChild(cell);
    }

    trayEl.innerHTML = '';
    tray.forEach((p, idx) => {
      if (!p) return;
      const wrap = document.createElement('div');
      wrap.className = 'bc-piece' + (idx === selectedIdx ? ' selected' : '');
      let maxR = 0, maxC = 0;
      p.cells.forEach(([r, c]) => { if (r > maxR) maxR = r; if (c > maxC) maxC = c; });
      wrap.style.gridTemplateColumns = 'repeat(' + (maxC + 1) + ', 15px)';
      for (let r = 0; r <= maxR; r++) {
        for (let c = 0; c <= maxC; c++) {
          const has = p.cells.some(([pr, pc]) => pr === r && pc === c);
          const div = document.createElement('div');
          if (has) div.className = 'bc-piece-cell';
          wrap.appendChild(div);
        }
      }
      wrap.onclick = () => {
        selectedIdx = idx;
        render();
      };
      trayEl.appendChild(wrap);
    });

    if (score > best) { best = score; }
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
      combo += 1;
      score += toClear.size * 20 * combo;
      return true;
    }
    return false;
  }

  function addXpSafe(amount) {
    if (typeof addXp === 'function') addXp(amount);
  }

  function tryPlace(row, col) {
    if (selectedIdx < 0 || !tray[selectedIdx]) {
      if (typeof showToast === 'function') showToast('اختر قطعة من الأسفل أولاً');
      return;
    }
    const piece = tray[selectedIdx];
    if (!canFit(piece, row, col)) {
      if (typeof showToast === 'function') showToast('ما يكفي مكان هنا');
      return;
    }

    piece.cells.forEach(([dr, dc]) => {
      grid[(row + dr) * 8 + (col + dc)] = 1;
    });
    score += piece.cells.length * 10;
    tray[selectedIdx] = null;
    selectedIdx = -1;

    const cleared = clearLines();
    const isEmpty = grid.every(v => v === 0);

    if (cleared && isEmpty) {
      level += 1;
      score += 500;
      combo += 1;
      addXpSafe(2);
      if (typeof showFloating === 'function') {
        showFloating(window.innerWidth / 2, window.innerHeight / 2, '+' + level + ' مستوى +2 XP', '#fef08a');
      } else if (typeof showToast === 'function') {
        showToast('مبروك المستوى ' + level + '! +2 XP');
      }
      refillTray();
    } else {
      if (tray.every(p => p === null)) {
        refillTray();
      }
      if (!anyMovePossible()) {
        goEl.classList.add('open');
      }
    }

    if (score > best) best = score;
    save();
    render();
  }

  function resetBoard(keepLevel) {
    grid = Array(64).fill(0);
    combo = 0;
    if (!keepLevel) score = 0;
    refillTray();
    goEl.classList.remove('open');
    save();
    render();
  }

  document.getElementById('bcResetBtn').onclick = () => resetBoard(true);
  document.getElementById('bcClearBtn').onclick = () => {
    // زر تجربة: يفرغ الشاشة ويرفع المستوى ويعطي XP
    grid = Array(64).fill(0);
    level += 1;
    addXpSafe(2);
    if (typeof showToast === 'function') showToast('تفريغ تجريبي: +2 XP');
    refillTray();
    save();
    render();
  };
  document.getElementById('bcRetryBtn').onclick = () => resetBoard(true);

  refillTray();
  render();
})();
