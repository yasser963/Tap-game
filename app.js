const tg = window.Telegram && window.Telegram.WebApp ? window.Telegram.WebApp : null;
if (tg && tg.expand) tg.expand();

const BOT_USERNAME = 'CoinFarmsBot';
const user = tg && tg.initDataUnsafe && tg.initDataUnsafe.user ? tg.initDataUnsafe.user : null;
if (user && user.first_name) {
  document.getElementById('userName').innerText = "هلا " + user.first_name + " 🌱";
}

const STATE_KEY = 'cf_state_v40';
let saved = null;
try { saved = JSON.parse(localStorage.getItem(STATE_KEY) || 'null'); } catch (e) { saved = null; }

let score = saved ? Number(saved.score) || 0 : 0;
let tapPower = saved ? Number(saved.tapPower) || 1 : 1;
let maxEnergy = saved ? Number(saved.maxEnergy) || 500 : 500;
let energy = saved ? Math.min(Number(saved.energy) || maxEnergy, maxEnergy) : maxEnergy;
let xp = saved ? Number(saved.xp) || 0 : 0;
let level = saved ? Number(saved.level) || 1 : 1;
let lastEnergyTs = saved ? Number(saved.lastEnergyTs) || Date.now() : Date.now();
let plots = saved && Array.isArray(saved.plots) ? saved.plots : Array.from({ length: 9 }, (_, i) => ({ unlocked: i < 2, seed: null, plantedAt: 0 }));
let barn = saved && saved.barn ? saved.barn : { sprout: 0, corn: 0, flower: 0, tree: 0 };
let vip = saved ? Boolean(saved.vip) : false;
let vipUntil = saved ? Number(saved.vipUntil) || 0 : 0;
let selectedSeed = 'sprout';
let lastTapTime = 0;
let refCount = saved ? Number(saved.refCount) || 0 : 0;

const SEEDS = {
  sprout:     { name: 'شتلة',        icon: '🌱', timeSec: 60,   unlockLevel: 1,  unlockXp: 0,    opensPlot: null, plantCost: 2,    plantCur: 'xp', sellReward: 3,    sellCur: 'xp' },
  corn:       { name: 'ذرة',         icon: '🌽', timeSec: 180,  unlockLevel: 4,  unlockXp: 100,  opensPlot: 3,    plantCost: 5,    plantCur: 'xp', sellReward: 7,    sellCur: 'xp' },
  flower:     { name: 'عباد شمس',    icon: '🌻', timeSec: 600,  unlockLevel: 7,  unlockXp: 500,  opensPlot: 4,    plantCost: 6,    plantCur: 'xp', sellReward: 9,    sellCur: 'xp' },
  tree:       { name: 'شجرة كوين',   icon: '🌳', timeSec: 1200, unlockLevel: 10, unlockXp: 1000, opensPlot: 5,    plantCost: 100,  plantCur: 'xp', sellReward: 125,  sellCur: 'xp' },
  strawberry: { name: 'فراولة',      icon: '🍓', timeSec: 1800, unlockLevel: 15, unlockXp: 2000, opensPlot: 6,    plantCost: 150,  plantCur: 'xp', sellReward: 180,  sellCur: 'xp' },
  watermelon: { name: 'بطيخ',        icon: '🍉', timeSec: 3600, unlockLevel: 20, unlockXp: 4000, opensPlot: 7,    plantCost: 300,  plantCur: 'xp', sellReward: 360,  sellCur: 'xp' },
  golden:     { name: 'شجرة ذهبية',  icon: '🌟', timeSec: 7200, unlockLevel: 25, unlockXp: 8000, opensPlot: 8,    plantCost: 500,  plantCur: 'xp', sellReward: 600,  sellCur: 'xp' }
};

const STAR_PACKS = [
  { id: 'p15', stars: 15, title: 'بداية المزرعة', desc: '5,000 عملة + 500 XP' },
  { id: 'p50', stars: 50, title: 'VIP المزرعة (24 ساعة)', desc: '25,000 عملة + تسريع نمو 2x' },
  { id: 'p150', stars: 150, title: 'باقة الذهب', desc: '100,000 عملة + 5 بذور شجرة كوين' },
  { id: 'p300', stars: 300, title: 'مزرعة أسطورية', desc: '250,000 عملة + VIP دائم + تسريع 2x' }
];

function isVipActive() { return vip || Date.now() < vipUntil; }
const PLOT_REQS = [null,null,{level:2,xp:50},{level:4,xp:100},{level:7,xp:500},{level:10,xp:1000},{level:15,xp:2000},{level:20,xp:4000},{level:25,xp:8000}];
function xpNeeded(lv) { return lv * 100; }
function getTapCost() { return Math.floor(100 * Math.pow(2.1, tapPower - 1)); }
function getEnergyCost() { return Math.floor(500 * Math.pow(2.3, Math.floor((maxEnergy - 500) / 250))); }
function refillCost() { return Math.max(300, (maxEnergy - energy) * 2); }

function saveState() {
  try {
    localStorage.setItem(STATE_KEY, JSON.stringify({
      score, tapPower, maxEnergy, energy, xp, level, lastEnergyTs, plots, barn, vip, vipUntil, refCount
    }));
  } catch (e) {}
}

function addXp(amount) {
  xp += amount;
  while (xp >= xpNeeded(level)) {
    xp -= xpNeeded(level);
    level += 1;
    maxEnergy += 100;
    energy = maxEnergy;
  }
  updateUI();
}

function showFloating(x, y, text, color) {
  const el = document.createElement('div');
  el.className = 'floating-text';
  el.innerText = text;
  if (color) el.style.color = color;
  el.style.left = (x + (Math.random() * 22 - 11)) + 'px';
  el.style.top = (y + (Math.random() * 14 - 7)) + 'px';
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 760);
}

const scoreEl = document.getElementById('score');
const energyEl = document.getElementById('energy');
const xpView = document.getElementById('xpView');
const levelView = document.getElementById('levelView');
const vipView = document.getElementById('vipView');
const xpBar = document.getElementById('xpBar');
const tapPowerView = document.getElementById('tapPowerView');
const farmGrid = document.getElementById('farmGrid');
const seedBar = document.getElementById('seedBar');
const coinsMarket = document.getElementById('coinsMarket');
const starsMarket = document.getElementById('starsMarket');

function tickEnergy() {
  const now = Date.now();
  const elapsedSec = Math.floor((now - lastEnergyTs) / 1000);
  if (elapsedSec >= 2) {
    const gain = Math.floor(elapsedSec / 2);
    lastEnergyTs += gain * 2000;
    energy = Math.min(maxEnergy, energy + gain);
    updateUI();
  }
}

function updateUI() {
  scoreEl.innerText = Math.floor(score);
  energyEl.innerText = Math.floor(energy);
  xpView.innerText = xp;
  levelView.innerText = level;
  vipView.innerText = isVipActive() ? 'نعم' : 'لا';
  xpBar.style.width = Math.min(100, (xp / xpNeeded(level)) * 100) + '%';
  tapPowerView.innerText = tapPower;
  saveState();
  renderFarm();
  renderMarket();
}

const tapBtn = document.getElementById('tapBtn');
tapBtn.addEventListener('click', (e) => {
  const now = Date.now();
  if (now - lastTapTime < 120) return;
  lastTapTime = now;
  if (energy < 1) return;
  score += tapPower;
  energy -= 1;
  updateUI();
  const rect = tapBtn.getBoundingClientRect();
  showFloating(e.clientX || rect.left + rect.width / 2, e.clientY || rect.top + rect.height / 2, '+' + tapPower);
});

function renderSeeds() {
  if (!seedBar) return; seedBar.innerHTML = '';
  Object.keys(SEEDS).forEach(function(key) {
    var s = SEEDS[key], unlocked = Boolean(seedUnlocked[key]);
    var btn = document.createElement('button');
    btn.className = 'seed-btn' + (selectedSeed === key && unlocked ? ' selected' : '');
    if (!unlocked) {
      btn.innerHTML = '🔒 ' + s.name + '<small>Lv.' + s.unlockLevel + ' • ' + s.unlockXp + ' XP</small>';
      btn.style.opacity = '0.65';
    } else {
      btn.innerHTML = s.icon + ' ' + s.name + '<small>زرع: ' + s.plantCost + ' XP • بيع: ' + s.sellReward + ' XP</small>';
    }
    btn.onclick = function() { if (unlocked) { selectedSeed = key; renderSeeds(); } else buySeed(key); };
    seedBar.appendChild(btn);
  });
}
function renderFarm() {
  if (!farmGrid) return;
  farmGrid.innerHTML = '';
  const now = Date.now();
  plots.forEach((plot, idx) => {
    const div = document.createElement('div');
    div.className = 'plot' + (!plot.unlocked ? ' locked' : '');
    if (!plot.unlocked) {
      const unlockCost = 1000 * (idx - 5);
      div.innerHTML = '🔒<div class="timer">' + unlockCost + '</div>';
      div.onclick = () => { if (score >= unlockCost) { score -= unlockCost; plot.unlocked = true; updateUI(); } };
    } else if (!plot.seed) {
      div.innerHTML = '➕';
      div.onclick = () => {
        const s = SEEDS[selectedSeed];
        if (score >= s.cost) { score -= s.cost; plot.seed = selectedSeed; plot.plantedAt = Date.now(); updateUI(); }
      };
    } else {
      const s = SEEDS[plot.seed];
      const speed = isVipActive() ? 2 : 1;
      const elapsed = Math.floor(((now - plot.plantedAt) / 1000) * speed);
      const left = s.timeSec - elapsed;
      if (left > 0) {
        div.innerHTML = s.icon + '<div class="timer">' + left + 'ث</div>';
      } else {
        div.innerHTML = s.icon + '<div class="ready-label">احصد!</div>';
        div.onclick = () => {
          barn[plot.seed] = (barn[plot.seed] || 0) + 1;
          addXp(s.xp);
          plot.seed = null;
          plot.plantedAt = 0;
          updateUI();
          showFloating(window.innerWidth / 2, window.innerHeight / 2, '+1 ' + s.name, '#4ade80');
        };
      }
    }
    farmGrid.appendChild(div);
  });
}

function renderMarket() {
  if (!coinsMarket) return;
  coinsMarket.innerHTML = '';
  const barnTitle = document.createElement('div');
  barnTitle.className = 'section-title';
  barnTitle.innerText = '🏪 المخزن: 🌱 ' + (barn.sprout || 0) + ' | 🌽 ' + (barn.corn || 0) + ' | 🌻 ' + (barn.flower || 0) + ' | 🌳 ' + (barn.tree || 0);
  coinsMarket.appendChild(barnTitle);

  Object.keys(SEEDS).forEach(key => {
    const s = SEEDS[key];
    const count = barn[key] || 0;
    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = '<div><h3>' + s.icon + ' بيع ' + s.name + '</h3><p>المخزن: ' + count + ' • سعر البيع: ' + s.reward + '</p></div><button ' + (count <= 0 ? 'disabled' : '') + '>بيع (' + count + ')</button>';
    card.querySelector('button').onclick = () => {
      if (barn[key] > 0) {
        const total = barn[key] * s.reward;
        score += total;
        barn[key] = 0;
        updateUI();
        showFloating(window.innerWidth / 2, window.innerHeight / 2, '+' + total, '#facc15');
      }
    };
    coinsMarket.appendChild(card);
  });

  const upTitle = document.createElement('div');
  upTitle.className = 'section-title';
  upTitle.innerText = '⚡ الترقيات';
  coinsMarket.appendChild(upTitle);

  const upgrades = [
    { title: 'ترقية قوة النقرة (+1)', desc: 'تزيد العملات لكل نقرة', cost: getTapCost(), disabled: score < getTapCost(), action: () => { score -= getTapCost(); tapPower += 1; updateUI(); } },
    { title: 'ترقية سعة الطاقة (+250)', desc: 'تزيد الحد الأقصى للطاقة', cost: getEnergyCost(), disabled: score < getEnergyCost() || maxEnergy >= 3000, action: () => { score -= getEnergyCost(); maxEnergy += 250; energy = maxEnergy; updateUI(); } },
    { title: 'تعبئة الطاقة فوراً', desc: 'تعبئة كاملة مقابل عملات', cost: refillCost(), disabled: score < refillCost() || energy >= maxEnergy, action: () => { score -= refillCost(); energy = maxEnergy; updateUI(); } }
  ];

  upgrades.forEach(u => {
    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = '<div><h3>' + u.title + '</h3><p>' + u.desc + '</p></div><button ' + (u.disabled ? 'disabled' : '') + '>' + u.cost + '</button>';
    card.querySelector('button').onclick = u.action;
    coinsMarket.appendChild(card);
  });

  const resetCard = document.createElement('div');
  resetCard.className = 'card';
  resetCard.innerHTML = '<div><h3>🔄 إعادة ضبط المزرعة</h3><p>تصفير كل شي للتجربة</p></div><button style="background:#b91c1c">تصفير</button>';
  resetCard.querySelector('button').onclick = () => { localStorage.removeItem(STATE_KEY); location.reload(); };
  coinsMarket.appendChild(resetCard);
}

function renderStars() {
  starsMarket.innerHTML = '';
  STAR_PACKS.forEach(p => {
    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = '<div><h3>⭐ ' + p.title + '</h3><p>' + p.desc + '</p></div><button class="star">' + p.stars + ' ⭐</button>';
    card.querySelector('button').onclick = () => {
      if (tg && tg.showPopup) tg.showPopup({ title: 'متجر النجوم', message: 'الدفع الحقيقي يحتاج ربط السيرفر. الباقة: ' + p.title, buttons: [{ type: 'ok' }] });
      else alert('بعد ربط السيرفر: ' + p.title);
    };
    starsMarket.appendChild(card);
  });
}

const views = {
  tap: document.getElementById('tapView'),
  farm: document.getElementById('farmView'),
  market: document.getElementById('marketView'),
  invite: document.getElementById('inviteView')
};
const navBtns = {
  tap: document.getElementById('navTap'),
  farm: document.getElementById('navFarm'),
  market: document.getElementById('navMarket'),
  invite: document.getElementById('navInvite')
};

function switchView(name) {
  Object.keys(views).forEach(k => {
    views[k].classList.toggle('active', k === name);
    navBtns[k].classList.toggle('active', k === name);
  });
  if (name === 'farm') renderFarm();
  if (name === 'market') renderMarket();
}
navBtns.tap.onclick = () => switchView('tap');
navBtns.farm.onclick = () => switchView('farm');
navBtns.market.onclick = () => switchView('market');
navBtns.invite.onclick = () => switchView('invite');

document.getElementById('tabCoins').onclick = () => {
  document.getElementById('tabCoins').classList.add('active');
  document.getElementById('tabStars').classList.remove('active');
  coinsMarket.style.display = 'flex';
  starsMarket.style.display = 'none';
};
document.getElementById('tabStars').onclick = () => {
  document.getElementById('tabStars').classList.add('active');
  document.getElementById('tabCoins').classList.remove('active');
  starsMarket.style.display = 'flex';
  coinsMarket.style.display = 'none';
  renderStars();
};

function initReferral() {
  const myId = user && user.id ? String(user.id) : 'user_' + Math.floor(Math.random() * 999999);
  const refParam = (tg && tg.initDataUnsafe && tg.initDataUnsafe.start_param) || new URLSearchParams(location.search).get('ref');
  const refLink = 'https://t.me/' + BOT_USERNAME + '?start=' + myId;
  document.getElementById('refLinkBox').innerText = refLink;

  if (refParam && !localStorage.getItem('cf_ref_flag')) {
    localStorage.setItem('cf_ref_flag', refParam);
    score += 1000;
    addXp(50);
  }

  document.getElementById('shareBtn').onclick = () => {
    const text = encodeURIComponent('🌱 العب Coin Farms واجمع العملات وابنِ مزرعتك!');
    const url = encodeURIComponent(refLink);
    if (tg && tg.openTelegramLink) tg.openTelegramLink('https://t.me/share/url?url=' + url + '&text=' + text);
    else window.open('https://t.me/share/url?url=' + url + '&text=' + text, '_blank');
  };

  document.getElementById('copyRefBtn').onclick = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(refLink).then(() => {
        if (tg && tg.showAlert) tg.showAlert('تم نسخ رابط الدعوة!');
        else alert('تم النسخ');
      });
    }
  };
  document.getElementById('refCountBtn').innerText = refCount;
}

function spawnRandomEvent() {
  if (document.querySelector('.event-item')) return;
  const item = document.createElement('div');
  item.className = 'event-item';
  item.innerText = Math.random() > 0.5 ? '🌱' : '🪙';
  const pad = 70;
  const x = pad + Math.random() * (window.innerWidth - pad * 2);
  const y = pad + Math.random() * (window.innerHeight - pad * 3);
  item.style.left = x + 'px';
  item.style.top = y + 'px';
  let caught = false;
  item.onclick = () => {
    caught = true;
    addXp(20);
    score += 200;
    updateUI();
    showFloating(x, y, '+20 XP', '#c084fc');
    item.remove();
  };
  document.body.appendChild(item);
  setTimeout(() => { if (!caught) item.remove(); }, 3000);
}

setInterval(spawnRandomEvent, 5 * 60 * 1000);
setInterval(tickEnergy, 1000);
setInterval(() => { if (views.farm.classList.contains('active')) renderFarm(); }, 1000);

renderSeeds();
initReferral();
tickEnergy();
updateUI();
