var tg = window.Telegram && window.Telegram.WebApp ? window.Telegram.WebApp : null;
if (tg && tg.expand) tg.expand();
var BOT_USERNAME = 'Coinfarms_bot';
var CHANNEL_LINK = 'https://t.me/CoinFarmsChannel';
var WORKER_URL = '';
if (!window.CFStore) {
  window.CFStore = {
    get: function(k){ return localStorage.getItem(k); },
    set: function(k,v){ localStorage.setItem(k,v); },
    remove: function(k){ localStorage.removeItem(k); },
    init: function(ks,cb){ cb&&cb(); },
    isCloud: function(){ return false; }
  };
}
var user = tg && tg.initDataUnsafe && tg.initDataUnsafe.user ? tg.initDataUnsafe.user : null;
if (user && user.first_name) {
  var un = document.getElementById('userName');
  if (un) un.innerText = 'هلا ' + user.first_name + ' 🌱' + (CFStore.isCloud() ? ' ☁️' : '');
}
var KEY = 'cf_clean_v100';
var saved = null;
try { saved = JSON.parse(CFStore.get(KEY) || 'null'); } catch(e){}
var score = saved ? Number(saved.score)||0 : 0;
var tapPower = saved ? Number(saved.tapPower)||1 : 1;
var maxEnergy = saved ? Number(saved.maxEnergy)||500 : 500;
var energy = saved ? Math.min(Number(saved.energy)||maxEnergy, maxEnergy) : maxEnergy;
var energyUps = (saved && typeof saved.energyUps === 'number') ? Number(saved.energyUps) : (saved ? Math.max(0, Math.round((Number(saved.maxEnergy||500)-500)/250)) : 0);
var totalXp = saved ? Number(saved.totalXp)||0 : 0;
var spentXp = saved ? Number(saved.spentXp)||0 : 0;
var lastEnergyTs = saved ? Number(saved.lastEnergyTs)||Date.now() : Date.now();
var snakeState = saved && saved.snakeState ? saved.snakeState : { shieldUntil: 0, shieldType: '', bestScore: 0, totalKills: 0 };
var myLand = saved && saved.myLand ? saved.myLand : null;
var plots = saved && Array.isArray(saved.plots) && saved.plots.length===9
  ? saved.plots
  : Array.from({length:9}, function(_,i){ return {unlocked:i<2, seed:null, plantedAt:0}; });
var seedUnlocked = saved && saved.seedUnlocked ? saved.seedUnlocked : {sprout:true};
var barn = saved && saved.barn ? saved.barn : {};
var adsToday = saved ? Number(saved.adsToday)||0 : 0;
var adsDate = saved ? saved.adsDate||'' : '';
var adsBatch = saved ? Number(saved.adsBatch)||0 : 0;
var nextBatch = saved ? Number(saved.nextBatch)||0 : 0;
var channelDone = saved ? Boolean(saved.channelDone) : false;
var channelDate = saved ? saved.channelDate||'' : '';
var streak = saved && saved.streak ? saved.streak : { days:0, lastDay:'', bonus7:false, bonus30:false };
var golden = saved && saved.golden ? saved.golden : { date:'', taskId:'' };
var chest = saved && saved.chest ? saved.chest : { lastSpawn:0, pendingId:0 };
var goldenHour = saved && saved.goldenHour ? saved.goldenHour : { date:'', startsAt:0, endsAt:0 };
var dailyTasks = saved && saved.dailyTasks ? saved.dailyTasks : { date: '', storyDone: false, socialPosts: 0, farmVisited: false, crashCleared: false, bonusClaimed: false };
var selectedSeed = 'sprout';
var lastTap = 0;

var SEEDS = {
  sprout:     {name:'شتلة', icon:'🌱', time:60,   lv:1,  uxp:0,    plant:2,   sell:3},
  corn:       {name:'ذرة', icon:'🌽', time:180,  lv:4,  uxp:100,  plant:5,   sell:7},
  flower:     {name:'عباد شمس', icon:'🌻', time:600,  lv:7,  uxp:500,  plant:6,   sell:9},
  tree:       {name:'شجرة كوين', icon:'🌳', time:1200, lv:10, uxp:1000, plant:100, sell:125},
  strawberry: {name:'فراولة', icon:'🍓', time:1800, lv:15, uxp:2000, plant:150, sell:180},
  watermelon: {name:'بطيخ', icon:'🍉', time:3600, lv:20, uxp:4000, plant:300, sell:360},
  golden:     {name:'شجرة ذهبية', icon:'🌟', time:7200, lv:25, uxp:8000, plant:500, sell:600}
};
Object.keys(SEEDS).forEach(function(k){
  if (typeof seedUnlocked[k] !== 'boolean') seedUnlocked[k] = (k === 'sprout');
  if (typeof barn[k] !== 'number') barn[k] = 0;
});
var REQS = [null,null,{lv:2,xp:50},{lv:4,xp:100},{lv:7,xp:500},{lv:10,xp:1000},{lv:15,xp:2000},{lv:20,xp:4000},{lv:25,xp:8000}];
var STAR_PACKS = [
  {id:'s15', stars:15, title:'باقة البداية', desc:'10,000 عملة + 30 XP + فتح حوض إضافي'},
  {id:'s50', stars:50, title:'باقة VIP', desc:'50,000 عملة + 100 XP + VIP 24 ساعة'},
  {id:'s150', stars:150, title:'باقة الذهب', desc:'200,000 عملة + 300 XP + VIP + فتح البذور المتاحة'},
  {id:'s300', stars:300, title:'المزرعة الأسطورية', desc:'500,000 عملة + 1000 XP + VIP دائم'}
];

function xpNeed(lv){ return Math.floor(60*lv*Math.pow(1.15, lv-1)); }
function levelInfo(t){
  var lv = 1, rem = t;
  while (rem >= xpNeed(lv)) { rem -= xpNeed(lv); lv++; }
  return {lv:lv, rem:rem};
}
function spendableXp(){ return Math.max(0, totalXp - spentXp); }
function save(){
  try {
    CFStore.set(KEY, JSON.stringify({
      score:score, tapPower:tapPower, maxEnergy:maxEnergy, energy:energy,
      totalXp:totalXp, spentXp:spentXp, lastEnergyTs:lastEnergyTs,
      plots:plots, seedUnlocked:seedUnlocked, barn:barn,
      adsToday:adsToday, adsDate:adsDate, adsBatch:adsBatch, nextBatch:nextBatch,
      channelDone:channelDone, channelDate:channelDate, energyUps:energyUps, dailyTasks:dailyTasks, streak:streak, golden:golden, chest:chest, goldenHour:goldenHour, myLand:myLand, savedAt:Date.now()
    }));
  } catch(e){}
}


var REGIONS = [
  { id:'oasis', name:'واحة', icon:'🌴', desc:'مزرعة خصبة بجانب واحة', price:5000, xpMult:1, sellMult:1.20, buffText:'+20% أرباح البيع' },
  { id:'forest', name:'غابة', icon:'🌲', desc:'أرض في قلب الغابة', price:8000, xpMult:1.15, sellMult:1, buffText:'+15% XP' },
  { id:'coast', name:'ساحل', icon:'🏖️', desc:'شاطئ هادئ', price:12000, xpMult:1.10, sellMult:1.10, buffText:'+10% XP +10% بيع' },
  { id:'mountain', name:'جبل', icon:'⛰️', desc:'قلعة جبلية', price:20000, xpMult:1, sellMult:1.25, buffText:'+25% أرباح البيع' },
  { id:'island', name:'جزيرة', icon:'🏝️', desc:'جزيرة نائية', price:35000, xpMult:1.20, sellMult:1.20, buffText:'+20% XP +20% بيع' }
];
var LAND_LEVELS = [
  { name:'كوخ', icon:'🛖', cost:0, income:15 },
  { name:'مزرعة', icon:'🌾', cost:5000, income:40 },
  { name:'قرية', icon:'🏘️', cost:20000, income:100 },
  { name:'بلدة', icon:'🏛️', cost:75000, income:250 },
  { name:'مدينة', icon:'🏯', cost:250000, income:600 },
  { name:'قصر', icon:'🏰', cost:800000, income:1500 },
  { name:'مملكة', icon:'👑', cost:2500000, income:4000 }
];
function getLandRegion(){ if(!myLand) return null; return REGIONS.find(function(r){ return r.id === myLand.regionId; }) || REGIONS[0]; }
function getLandLevel(){ if(!myLand) return null; return LAND_LEVELS[(myLand.level||1)-1] || LAND_LEVELS[0]; }
function getLandXpMult(){ var r = getLandRegion(); return r ? r.xpMult : 1; }
function getLandSellMult(){ var r = getLandRegion(); return r ? r.sellMult : 1; }

function todayKey(){ var d=new Date(); return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate(); }

function pickGoldenTask(){
  var today = todayKey();
  if (golden.date === today && golden.taskId) return golden.taskId;
  var pool = ['story','social','farm','crash','subscribe','ad'];
  var id = pool[Math.floor(Math.random()*pool.length)];
  golden = { date: today, taskId: id };
  save();
  return id;
}
function isGolden(id){ return pickGoldenTask() === id; }
function xpWithGolden(base, taskId){
  var mult = isGolden(taskId) ? 3 : 1;
  if (Date.now() < goldenHour.endsAt) mult *= 2;
  return Math.round(base * mult);
}
function updateStreakIfNeeded(){
  var today = todayKey();
  if (streak.lastDay === today) return;
  var d = new Date(); d.setDate(d.getDate()-1);
  var yest = d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();
  if (streak.lastDay === yest) streak.days = (streak.days||0)+1;
  else { streak.days = 1; streak.bonus7 = false; streak.bonus30 = false; }
  streak.lastDay = today;
  save();
  if (streak.days >= 7 && !streak.bonus7) { streak.bonus7 = true; addXp(50); showToast('🔥 '+streak.days+' أيام! +50 XP'); }
  if (streak.days >= 30 && !streak.bonus30) { streak.bonus30 = true; addXp(200); showToast('🏆 30 يوم! +200 XP'); }
}
function maybeGoldenHour(){
  var today = todayKey();
  if (goldenHour.date === today) return;
  if (Date.now() < goldenHour.endsAt) return;
  if (Math.random() < 0.02) {
    goldenHour = { date: today, startsAt: Date.now(), endsAt: Date.now()+60000 };
    save();
    showToast('⚡ ساعة الذهب بدأت! كل XP مضاعف ×2 لمدة 60 ثانية');
  }
}

function resetDailyTasksIfNeeded(){
  var today = todayKey();
  if (dailyTasks.date !== today) {
    dailyTasks = { date: today, storyDone: false, socialPosts: 0, farmVisited: false, crashCleared: false, bonusClaimed: false };
    save();
  }
}

function showToast(m){ if (tg && tg.showAlert) tg.showAlert(m); else alert(m); }
function showFloating(x,y,t,c){
  var d = document.createElement('div');
  d.className = 'floating-text'; d.innerText = t;
  if (c) d.style.color = c;
  d.style.left = x+'px'; d.style.top = y+'px';
  document.body.appendChild(d);
  setTimeout(function(){ d.remove(); }, 700);
}
function addXp(n){
   n = Math.floor(n * getLandXpMult()); var old = levelInfo(totalXp).lv;
  totalXp += Math.floor(n);
  var now = levelInfo(totalXp).lv;
  if (now > old && typeof playSound === 'function') playSound('levelup');
  save(); updateUI();
}
function getTapCost(){ return Math.floor(100*Math.pow(2.1, tapPower-1)); }
function getEnergyCost(){ return Math.floor(500*Math.pow(2.3, Math.min(energyUps, 12))); }
function refillCost(){ return Math.max(300, (maxEnergy-energy)*2); }
function buySeed(key){
  var s = SEEDS[key];
  if (seedUnlocked[key]) { selectedSeed = key; renderSeeds(); return; }
  var lv = levelInfo(totalXp).lv;
  if (lv < s.lv) { showToast('تحتاج المستوى ' + s.lv); return; }
  if (spendableXp() < s.uxp) { showToast('تحتاج ' + s.uxp + ' XP'); return; }
  spentXp += s.uxp; seedUnlocked[key] = true; selectedSeed = key;
  if (typeof playSound === 'function') playSound('money');
  save(); updateUI(); showToast('تم فتح ' + s.name + ' ✅');
}

function renderSeeds(){
  var sb = document.getElementById('seedBar'); if (!sb) return;
  sb.innerHTML = '';
  Object.keys(SEEDS).forEach(function(key){
    var s = SEEDS[key], unlocked = Boolean(seedUnlocked[key]);
    var btn = document.createElement('button');
    btn.className = 'seed-btn' + (selectedSeed===key && unlocked ? ' selected' : '');
    if (!unlocked) {
      btn.innerHTML = '🔒 ' + s.name + '<small>Lv.' + s.lv + ' • ' + s.uxp + ' XP</small>';
      btn.style.opacity = '0.65';
    } else {
      btn.innerHTML = s.icon + ' ' + s.name + '<small>زرع: ' + s.plant + ' XP • بيع: ' + s.sell + ' XP</small>';
    }
    btn.onclick = function(){ if (unlocked) { selectedSeed = key; renderSeeds(); } else buySeed(key); };
    sb.appendChild(btn);
  });
}

function renderFarm(){
  var fg = document.getElementById('farmGrid'); if (!fg) return;
  fg.innerHTML = '';
  var now = Date.now(), info = levelInfo(totalXp), xp = spendableXp();
  plots.forEach(function(plot, idx){
    var div = document.createElement('div');
    div.className = 'plot' + (!plot.unlocked ? ' locked' : '');
    if (!plot.unlocked) {
      var req = REQS[idx] || {lv:25, xp:8000};
      div.innerHTML = '🔒<div style="font-size:10px;color:#facc15">Lv.' + req.lv + '</div><div style="font-size:9px">' + req.xp + ' XP</div>';
      div.onclick = function(){
        if (info.lv < req.lv) { showToast('تحتاج المستوى ' + req.lv); return; }
        if (xp < req.xp) { showToast('تحتاج ' + req.xp + ' XP'); return; }
        spentXp += req.xp; plot.unlocked = true;
        if (typeof playSound === 'function') playSound('money');
        save(); updateUI(); showToast('تم فتح الحوض ✅');
      };
    } else if (!plot.seed) {
      div.innerHTML = '➕';
      div.onclick = function(){
        var s = SEEDS[selectedSeed];
        if (!seedUnlocked[selectedSeed]) { showToast('اختر بذرة مفتوحة'); return; }
        if (spendableXp() < s.plant) { showToast('تحتاج ' + s.plant + ' XP للزراعة'); return; }
        spentXp += s.plant; plot.seed = selectedSeed; plot.plantedAt = Date.now();
        if (typeof playSound === 'function') playSound('plant');
        save(); updateUI();
      };
    } else {
      var s = SEEDS[plot.seed], elapsed = Math.floor((now - plot.plantedAt)/1000), left = s.time - elapsed;
      if (left > 0) {
        div.innerHTML = s.icon + '<div class="timer">' + left + 'ث</div>';
      } else {
        div.innerHTML = s.icon + '<div class="ready-label">احصد!</div>';
        div.onclick = function(){
          barn[plot.seed] = (barn[plot.seed]||0) + 1;
          plot.seed = null; plot.plantedAt = 0;
          if (typeof playSound === 'function') playSound('harvest');
          save(); updateUI();
          showFloating(window.innerWidth/2, window.innerHeight/2, '+1 ' + s.name, '#4ade80');
        };
      }
    }
    fg.appendChild(div);
  });
}

function sellCrop(key){
  var s = SEEDS[key], c = barn[key]||0; if (c <= 0) return;
  var gain = Math.floor(c * s.sell * getLandSellMult()); totalXp += gain; barn[key] = 0;
  if (typeof playSound === 'function') playSound('money');
  save(); updateUI();
  showFloating(window.innerWidth/2, window.innerHeight/2, '+' + gain + ' XP', '#c084fc');
}

function renderMarket(){
  var cm = document.getElementById('coinsMarket'); if (!cm) return;
  cm.innerHTML = '';
  var t = document.createElement('div'); t.className = 'section-title';
  var line = '🏪 المخزن:';
  Object.keys(SEEDS).forEach(function(k){ line += ' ' + SEEDS[k].icon + ' ' + (barn[k]||0) + ' |'; });
  t.innerText = line; cm.appendChild(t);
  Object.keys(SEEDS).forEach(function(key){
    var s = SEEDS[key], c = barn[key]||0;
    var card = document.createElement('div'); card.className = 'card';
    card.innerHTML = '<div><h3>'+s.icon+' بيع '+s.name+'</h3><p>المخزن: '+c+' • زرع: '+s.plant+' XP • بيع: '+s.sell+' XP</p></div><button '+(c<=0?'disabled':'')+'>بيع ('+c+')</button>';
    card.querySelector('button').onclick = function(){ sellCrop(key); };
    cm.appendChild(card);
  });
  var ut = document.createElement('div'); ut.className = 'section-title'; ut.innerText = '⚡ الترقيات (عملات)'; cm.appendChild(ut);
  var ups = [
    {t:'ترقية قوة النقرة (+1)', d:'تزيد العملات لكل نقرة', c:getTapCost(), dis:score<getTapCost(), a:function(){ score-=getTapCost(); tapPower++; if(typeof playSound==='function') playSound('money'); save(); updateUI(); }},
    {t:'ترقية سعة الطاقة (+30)', d:'تزيد الحد الأقصى', c:getEnergyCost(), dis:score<getEnergyCost()||maxEnergy>=2000, a:function(){ score-=getEnergyCost(); maxEnergy+=30; energyUps++; energy=maxEnergy; if(typeof playSound==='function') playSound('money'); save(); updateUI(); }},
    {t:'تعبئة الطاقة فوراً', d:'تعبئة كاملة', c:refillCost(), dis:score<refillCost()||energy>=maxEnergy, a:function(){ score-=refillCost(); energy=maxEnergy; if(typeof playSound==='function') playSound('money'); save(); updateUI(); }}
  ];
  ups.forEach(function(u){
    var card = document.createElement('div'); card.className = 'card';
    card.innerHTML = '<div><h3>'+u.t+'</h3><p>'+u.d+'</p></div><button '+(u.dis?'disabled':'')+'>'+u.c+'</button>';
    card.querySelector('button').onclick = u.a; cm.appendChild(card);
  });
}

function renderStars(){
  var sm = document.getElementById('starsMarket'); if (!sm) return;
  sm.innerHTML = '';
  var head = document.createElement('div'); head.className = 'section-title';
  head.innerHTML = '⭐ ادعم المزرعة واحصل على مكافآت فورية!';
  sm.appendChild(head);
  STAR_PACKS.forEach(function(p){
    var card = document.createElement('div'); card.className = 'card star-card';
    card.innerHTML = '<div><h3>⭐ '+p.title+'</h3><p>'+p.desc+'</p></div><button class="star">'+p.stars+' ⭐</button>';
    card.querySelector('button').onclick = function(){
      if (tg && tg.showAlert) tg.showAlert('💳 الدفع الحقيقي بالنجوم يتفعل بعد ربط السيرفر بالكامل.\nحالياً الباقات معروضة للاستعراض فقط.');
      else alert('الدفع يتفعل بعد ربط السيرفر');
    };
    sm.appendChild(card);
  });
}
function renderTasks(){
  var tl = document.getElementById('tasksList'); if (!tl) return;
  tl.innerHTML = '';
  var sHdr = document.createElement('div'); sHdr.className = 'section-title'; sHdr.style.textAlign = 'center';
  sHdr.innerHTML = '🔥 السلسلة: ' + (streak.days||0) + ' يوم' + (streak.days >= 7 ? ' 🏅' : '');
  tl.appendChild(sHdr);
  var d = new Date(), today = d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();
  if (adsDate !== today) { adsDate = today; adsToday = 0; adsBatch = 0; nextBatch = 0; save(); }
  if (channelDate !== today) { channelDate = today; channelDone = false; save(); }
  var now = Date.now(), st = '', dis = false;
  if (adsToday >= 9) { st = 'وصلت الحد اليومي (9/9)'; dis = true; }
  else if (nextBatch > now) { st = 'الدفعة الجاية بعد ' + Math.ceil((nextBatch-now)/60000) + ' دقيقة'; dis = true; }
  else { st = 'متبقي بالدفعة: ' + (3-adsBatch) + ' • اليوم: ' + adsToday + '/9'; }
  var c1 = document.createElement('div'); c1.className = 'card';
  var gAd = isGolden('ad') ? '⭐ ' : '';
  c1.innerHTML = '<div><h3>'+gAd+'📺 مشاهدة إعلان ('+(isGolden('ad')?'+15':'+5')+' XP)</h3><p>'+(isGolden('ad')?'⭐ المهمة الذهبية اليوم ×3':'')+' • '+st+'</p></div><button '+(dis?'disabled':'')+'>مشاهدة</button>';
  c1.querySelector('button').onclick = watchAd; tl.appendChild(c1);
  var c2 = document.createElement('div'); c2.className = 'card';
  c2.innerHTML = '<div><h3>📢 مهمة الاشتراك اليومية (+15 XP)</h3><p>'+(channelDone?'تم الاستلام اليوم ✅':'اضغط استلام للربح (تتجدد يومياً)')+'</p></div><button class="blue" '+(channelDone?'disabled':'')+'>'+(channelDone?'تم':'استلام')+'</button>';
  c2.querySelector('button').onclick = function(){
    if (channelDone) return;
    channelDone = true; channelDate = today;
    addXp(xpWithGolden(15,'subscribe')); updateStreakIfNeeded(); save(); updateUI(); showToast('+15 XP');
  };
  tl.appendChild(c2);

  resetDailyTasksIfNeeded();
  var sCard = document.createElement('div'); sCard.className = 'card';
  sCard.innerHTML = '<div><h3>📖 نشر قصة (+5 XP)</h3><p>' + (dailyTasks.storyDone ? 'تم اليوم ✅' : 'انشر قصة تليجرام') + '</p></div><button class="blue" ' + (dailyTasks.storyDone ? 'disabled' : '') + '>' + (dailyTasks.storyDone ? 'تم' : 'نشر') + '</button>';
  sCard.querySelector('button').onclick = function(){
    if (dailyTasks.storyDone) return;
    var txt = '🌱 ألعب Coin Farms! 🪙 https://t.me/Coinfarms_bot #coinfarms';
    if (navigator.share) { navigator.share({ title: 'Coin Farms', text: txt, url: 'https://yasser963.github.io/Tap-game/' }).catch(function(){}); }
    else if (tg && tg.openTelegramLink) { try { tg.openTelegramLink('https://t.me/share/url?url=' + encodeURIComponent('https://yasser963.github.io/Tap-game/') + '&text=' + encodeURIComponent(txt)); } catch(e){} }
    else if (navigator.clipboard) { navigator.clipboard.writeText(txt); }
    dailyTasks.storyDone = true; addXp(xpWithGolden(5,'story')); updateStreakIfNeeded(); save(); updateUI(); showToast('+5 XP لنشر القصة!');
  };
  tl.appendChild(sCard);

  var socCard = document.createElement('div'); socCard.className = 'card';
  var socDisabled = dailyTasks.socialPosts >= 3;
  socCard.innerHTML = '<div><h3>📤 نشر سوشل ميديا (+6 XP)</h3><p>' + dailyTasks.socialPosts + '/3 اليوم • استخدم #coinfarms</p></div><button class="blue" ' + (socDisabled ? 'disabled' : '') + '>' + (socDisabled ? 'تم' : 'نشر') + '</button>';
  socCard.querySelector('button').onclick = function(){
    if (dailyTasks.socialPosts >= 3) return;
    var txt = '🌱 العب Coin Farms معي! https://t.me/Coinfarms_bot #coinfarms';
    var url = 'https://yasser963.github.io/Tap-game/';
    if (navigator.share) { navigator.share({ title: 'Coin Farms', text: txt, url: url }).catch(function(){}); }
    else if (tg && tg.openTelegramLink) { try { tg.openTelegramLink('https://t.me/share/url?url=' + encodeURIComponent(url) + '&text=' + encodeURIComponent(txt)); } catch(e){} }
    else if (navigator.clipboard) { navigator.clipboard.writeText(txt); }
    dailyTasks.socialPosts++; addXp(xpWithGolden(6,'social')); updateStreakIfNeeded(); save(); updateUI(); showToast('+6 XP! (' + dailyTasks.socialPosts + '/3)');
  };
  tl.appendChild(socCard);

  var fCard = document.createElement('div'); fCard.className = 'card';
  fCard.innerHTML = '<div><h3>🏡 زيارة المزرعة (+2 XP)</h3><p>' + (dailyTasks.farmVisited ? 'تم اليوم ✅' : 'افتح المزرعة يومياً') + '</p></div><button class="blue" ' + (dailyTasks.farmVisited ? 'disabled' : '') + '>' + (dailyTasks.farmVisited ? 'تم' : 'زيارة') + '</button>';
  fCard.querySelector('button').onclick = function(){ if (dailyTasks.farmVisited) return; switchView('farm'); };
  tl.appendChild(fCard);

  var crCard = document.createElement('div'); crCard.className = 'card';
  crCard.innerHTML = '<div><h3>🧩 مسح لوحة كراش (+2 XP)</h3><p>' + (dailyTasks.crashCleared ? 'تم اليوم ✅' : 'امسح لوحة كراش كاملة') + '</p></div><button class="blue" ' + (dailyTasks.crashCleared ? 'disabled' : '') + '>' + (dailyTasks.crashCleared ? 'تم' : 'العب') + '</button>';
  crCard.querySelector('button').onclick = function(){ if (dailyTasks.crashCleared) return; switchView('block'); };
  tl.appendChild(crCard);

  var doneCount = (dailyTasks.storyDone ? 1 : 0) + (dailyTasks.socialPosts >= 3 ? 1 : 0) + (dailyTasks.farmVisited ? 1 : 0) + (dailyTasks.crashCleared ? 1 : 0) + (channelDone ? 1 : 0);
  var allDone = doneCount >= 5;
  var bCard = document.createElement('div'); bCard.className = 'card';
  if (allDone) { bCard.style.background = 'linear-gradient(90deg,#14532d,#16a34a)'; bCard.style.borderColor = '#facc15'; }
  bCard.innerHTML = '<div><h3>🏆 مكافأة إكمال المهام (+10 XP)</h3><p>' + doneCount + '/5 اليوم' + (dailyTasks.bonusClaimed ? ' • استلمت ✅' : allDone ? ' • جاهز للاستلام!' : ' • أكمل الكل للمكافأة') + '</p></div><button class="star" ' + (allDone && !dailyTasks.bonusClaimed ? '' : 'disabled') + '>' + (dailyTasks.bonusClaimed ? 'تم' : 'استلام') + '</button>';
  bCard.querySelector('button').onclick = function(){
    if (!allDone || dailyTasks.bonusClaimed) return;
    dailyTasks.bonusClaimed = true; addXp(10); save(); updateUI();
    showToast('🏆 +10 XP مكافأة الإكمال!');
  };
  tl.appendChild(bCard);}

function watchAd(){
  var modal = document.getElementById('adModal'), cd = document.getElementById('adCountdown'), cb = document.getElementById('closeAdBtn');
  if (!modal || !cb) return;
  modal.classList.add('open');
  var sec = 5; cb.disabled = true; cb.innerText = 'انتظر ' + sec + 'ث...';
  if (cd) cd.innerText = 'شاهد الإعلان للحصول على +5 XP';
  var timer = setInterval(function(){
    sec--;
    if (sec <= 0) {
      clearInterval(timer);
      cb.disabled = false; cb.innerText = 'استلام +5 XP';
      if (cd) cd.innerText = 'اكتمل الإعلان!';
    } else {
      cb.innerText = 'انتظر ' + sec + 'ث...';
    }
  }, 1000);
  cb.onclick = function(){
    if (cb.disabled) return;
    modal.classList.remove('open');
    adsToday++; adsBatch++;
    if (adsBatch >= 3) nextBatch = Date.now() + 7*3600*1000;
    addXp(5); save(); updateUI(); showToast('+5 XP');
  };
}


function renderLand(){
  var lc = document.getElementById('landContent');
  if (!lc) return;
  lc.innerHTML = '';

  if (!myLand) {
    var note = document.createElement('div');
    note.className = 'card';
    note.style.background = 'linear-gradient(90deg,#78350f,#d97706)';
    note.style.textAlign = 'center';
    note.innerHTML = '<div style="width:100%"><h3>🏡 اختر منطقتك</h3><p style="color:#fef3c7;font-size:11px">🪙 السعر بعملات اللعبة مؤقتاً — النسخة الكاملة بالنجوم قريباً</p></div>';
    lc.appendChild(note);

    REGIONS.forEach(function(r){
      var card = document.createElement('div');
      card.className = 'card';
      card.style.flexDirection = 'column';
      card.style.gap = '6px';
      card.style.textAlign = 'center';
      var canBuy = score >= r.price;
      card.innerHTML = '<div style="font-size:42px;line-height:1">'+r.icon+'</div>' +
        '<h3 style="color:#facc15;margin:4px 0;font-size:16px">'+r.name+'</h3>' +
        '<p style="font-size:11px">'+r.desc+'</p>' +
        '<p style="color:#4ade80;font-weight:bold;font-size:12px">'+r.buffText+'</p>' +
        '<p style="color:#facc15;font-size:13px">'+r.price.toLocaleString()+' 🪙</p>' +
        '<button class="star" style="width:100%;padding:10px;margin-top:4px" '+(canBuy?'':'disabled')+'>'+(canBuy?'شراء':'تحتاج '+(r.price-score).toLocaleString()+' أكثر')+'</button>';
      card.querySelector('button').onclick = function(){
        if (score < r.price) return;
        function doBuy(){
          score -= r.price;
          myLand = { regionId: r.id, level: 1, lastCollect: Date.now(), boughtAt: Date.now() };
          if (typeof playSound === 'function') playSound('money');
          save(); updateUI();
          showToast('🎉 أصبحت '+r.name+' ملكك!');
        }
        if (tg && tg.showConfirm) {
          tg.showConfirm('شراء '+r.name+' بـ '+r.price.toLocaleString()+' عملة؟', function(ok){ if(ok) doBuy(); });
        } else if (confirm('شراء '+r.name+'؟')) { doBuy(); }
      };
      lc.appendChild(card);
    });
    return;
  }

  var region = getLandRegion();
  var lvl = getLandLevel();
  var nextLvl = myLand.level < LAND_LEVELS.length ? LAND_LEVELS[myLand.level] : null;
  var elapsedMs = Date.now() - (myLand.lastCollect || Date.now());
  var accumulated = Math.max(0, Math.floor(elapsedMs / 60000 * lvl.income));

  var mainCard = document.createElement('div');
  mainCard.className = 'card';
  mainCard.style.flexDirection = 'column';
  mainCard.style.background = 'linear-gradient(180deg, #0f1c33, #1e293b)';
  mainCard.style.border = '2px solid #facc15';
  mainCard.style.padding = '14px';
  mainCard.style.textAlign = 'center';
  mainCard.innerHTML = '<div style="font-size:64px;line-height:1.2">'+region.icon+lvl.icon+'</div>' +
    '<h3 style="font-size:20px;color:#facc15;margin:8px 0">'+lvl.name+' في '+region.name+'</h3>' +
    '<p style="color:#4ade80;font-weight:bold;margin:4px 0">'+region.buffText+'</p>' +
    '<p style="color:#94a3b8;font-size:12px;margin:4px 0">المستوى '+myLand.level+' / '+LAND_LEVELS.length+'</p>' +
    '<p style="color:#7dd3fc;font-size:13px;margin:4px 0">الدخل: '+lvl.income+' عملة/دقيقة</p>';
  lc.appendChild(mainCard);

  var collectCard = document.createElement('div');
  collectCard.className = 'card';
  var canCollect = accumulated >= 10;
  collectCard.innerHTML = '<div><h3>💰 جمع الدخل</h3><p>متراكم: <span id="landAccum">'+accumulated.toLocaleString()+'</span> عملة</p></div><button id="landCollectBtn" '+(canCollect?'':'disabled')+'>جمع</button>';
  collectCard.querySelector('button').onclick = function(){
    var lv = getLandLevel();
    var ms = Date.now() - (myLand.lastCollect || Date.now());
    var cur = Math.max(0, Math.floor(ms / 60000 * lv.income));
    if (cur < 10) return;
    score += cur;
    myLand.lastCollect = Date.now();
    if (typeof playSound === 'function') playSound('money');
    save(); updateUI();
    showToast('+'+cur.toLocaleString()+' عملة');
  };
  lc.appendChild(collectCard);

  if (nextLvl) {
    var upCard = document.createElement('div');
    upCard.className = 'card';
    var canUp = score >= nextLvl.cost;
    upCard.innerHTML = '<div><h3>⬆️ ترقية إلى '+nextLvl.icon+' '+nextLvl.name+'</h3><p>الدخل: '+nextLvl.income+' عملة/دقيقة</p></div><button '+(canUp?'':'disabled')+'>'+nextLvl.cost.toLocaleString()+'</button>';
    upCard.querySelector('button').onclick = function(){
      if (score < nextLvl.cost) return;
      score -= nextLvl.cost;
      myLand.level++;
      if (typeof playSound === 'function') playSound('levelup');
      save(); updateUI();
      showToast('🎉 أصبحت '+nextLvl.name+'!');
    };
    lc.appendChild(upCard);
  } else {
    var maxCard = document.createElement('div');
    maxCard.className = 'card';
    maxCard.style.background = 'linear-gradient(90deg,#78350f,#facc15)';
    maxCard.style.textAlign = 'center';
    maxCard.innerHTML = '<div style="width:100%"><h3>👑 مملكتك في قمة المجد!</h3><p>وصلت لأعلى مستوى</p></div>';
    lc.appendChild(maxCard);
  }

  var totalInvested = region.price;
  for (var i = 1; i < myLand.level; i++) totalInvested += LAND_LEVELS[i].cost;
  var sellReturn = Math.floor(totalInvested * 0.7);
  var sellCard = document.createElement('div');
  sellCard.className = 'card';
  sellCard.innerHTML = '<div><h3>🏷️ بيع الأرض</h3><p>ستستلم '+sellReturn.toLocaleString()+' عملة (70%)</p></div><button style="background:#b91c1c">بيع</button>';
  sellCard.querySelector('button').onclick = function(){
    function doSell(){
      score += sellReturn;
      myLand = null;
      save(); updateUI();
      showToast('تم البيع +'+sellReturn.toLocaleString()+' عملة');
    }
    if (tg && tg.showConfirm) {
      tg.showConfirm('بيع أرضك؟ ستحصل على '+sellReturn.toLocaleString()+' عملة', function(ok){ if(ok) doSell(); });
    } else if (confirm('بيع الأرض؟')) { doSell(); }
  };
  lc.appendChild(sellCard);
}

function renderInvite(){
  var box = document.getElementById('refLinkBox'); if (!box) return;
  var id = user && user.id ? String(user.id) : 'user_12345';
  box.innerText = 'https://t.me/' + BOT_USERNAME + '?start=' + id;
}

var views = {
  tap: document.getElementById('tapView'),
  farm: document.getElementById('farmView'),
  market: document.getElementById('marketView'),
  tasks: document.getElementById('tasksView'),
  invite: document.getElementById('inviteView'),
  land: document.getElementById('landView')
};
var navBtns = {
  tap: document.getElementById('navTap'),
  farm: document.getElementById('navFarm'),
  market: document.getElementById('navMarket'),
  tasks: document.getElementById('navTasks'),
  invite: document.getElementById('navInvite'),
  land: document.getElementById('navLand')
};

function switchView(n){
  Object.keys(views).forEach(function(k){
    if (views[k]) views[k].classList.toggle('active', k === n);
    if (navBtns[k]) navBtns[k].classList.toggle('active', k === n);
  });
  if (n === 'farm') { renderFarm(); resetDailyTasksIfNeeded(); if (!dailyTasks.farmVisited) { dailyTasks.farmVisited = true; addXp(xpWithGolden(2,'farm')); updateStreakIfNeeded(); save(); updateUI(); showToast('🎁 +2 XP لزيارة المزرعة'); } }
  if (n === 'market') renderMarket();
  if (n === 'tasks') renderTasks();
  if (n === 'invite') renderInvite(); if(n==='land') renderLand();
}
Object.keys(navBtns).forEach(function(k){
  if (navBtns[k]) navBtns[k].onclick = function(){ switchView(k); };
});

var tc = document.getElementById('tabCoins'), ts = document.getElementById('tabStars');
function openStarsTab(){
  if (ts) ts.classList.add('active');
  if (tc) tc.classList.remove('active');
  var sm = document.getElementById('starsMarket'), cm = document.getElementById('coinsMarket');
  if (sm) sm.style.display = 'flex';
  if (cm) cm.style.display = 'none';
  renderStars();
}
function openCoinsTab(){
  if (tc) tc.classList.add('active');
  if (ts) ts.classList.remove('active');
  var sm = document.getElementById('starsMarket'), cm = document.getElementById('coinsMarket');
  if (cm) cm.style.display = 'flex';
  if (sm) sm.style.display = 'none';
  renderMarket();
}
if (ts) ts.onclick = openStarsTab;
if (tc) tc.onclick = openCoinsTab;

function updateUI(){
  var info = levelInfo(totalXp);
  var el = document.getElementById('score'); if (el) el.innerText = Math.floor(score);
  el = document.getElementById('energy'); if (el) el.innerText = Math.floor(energy);
  el = document.getElementById('xpView'); if (el) el.innerText = spendableXp();
  el = document.getElementById('levelView'); if (el) el.innerText = info.lv;
  el = document.getElementById('vipView'); if (el) el.innerText = 'لا';
  el = document.getElementById('xpBar'); if (el) el.style.width = Math.min(100, (info.rem / xpNeed(info.lv)) * 100) + '%';
  el = document.getElementById('tapPowerView'); if (el) el.innerText = tapPower;
  renderSeeds(); renderFarm(); renderMarket(); renderStars(); renderTasks(); renderInvite(); renderLand();
}

var tapBtn = document.getElementById('tapBtn');
if (tapBtn) tapBtn.addEventListener('click', function(e){
  var now = Date.now(); if (now - lastTap < 120) return;
  lastTap = now;
  if (energy < 1) return;
  score += tapPower; energy -= 1; maybeGoldenHour();
  if (typeof playSound === 'function') playSound('coin');
  save(); updateUI();
  var r = tapBtn.getBoundingClientRect();
  showFloating(e.clientX || r.left + r.width/2, e.clientY || r.top + r.height/2, '+' + tapPower);
});

function tickEnergy(){
  var now = Date.now(), sec = Math.floor((now - lastEnergyTs)/1000);
  if (sec >= 2) {
    var gain = Math.floor(sec/2);
    lastEnergyTs += gain * 2000;
    energy = Math.min(maxEnergy, energy + gain);
    save(); updateUI();
  }
}
setInterval(tickEnergy, 1000);

function spawnEvent(){
  if (document.querySelector('.event-item')) return;
  var item = document.createElement('div');
  item.className = 'event-item';
  item.innerText = Math.random() > 0.5 ? '🌱' : '🪙';
  var pad = 70, x = pad + Math.random()*(window.innerWidth - pad*2), y = pad + Math.random()*(window.innerHeight - pad*3);
  item.style.left = x+'px'; item.style.top = y+'px';
  var caught = false;
  item.onclick = function(){
    if (caught) return; caught = true;
    score += 180; addXp(1); updateUI();
    showFloating(x, y, '+1 XP', '#c084fc');
    item.remove();
  };
  document.body.appendChild(item);
  setTimeout(function(){ if (!caught) item.remove(); }, 2000);
}
setInterval(spawnEvent, 5*60*1000);

function maybeSpawnChest(){
  if (document.querySelector('.chest-item')) return;
  var now = Date.now();
  if (now - (chest.lastSpawn||0) < 4*3600*1000) return;
  chest.lastSpawn = now; save();
  var item = document.createElement('div');
  item.className = 'event-item chest-item';
  item.innerHTML = '🎁';
  item.style.background = 'radial-gradient(circle,#fef08a,#d97706)';
  item.style.boxShadow = '0 0 35px #facc15';
  var pad = 70, x = pad + Math.random()*(window.innerWidth - pad*2), y = pad + Math.random()*(window.innerHeight - pad*3);
  item.style.left = x+'px'; item.style.top = y+'px';
  var caught = false;
  item.onclick = function(){
    if (caught) return; caught = true;
    item.remove();
    var r = Math.random();
    if (r < 0.05) { showToast('⭐ ربحت 10 نجوم! (تجريبي)'); score += 1000; }
    else if (r < 0.20) { var g = 5 + Math.floor(Math.random()*46); addXp(g); showToast('🎁 +'+g+' XP'); }
    else { var c = 50 + Math.floor(Math.random()*451); score += c; showToast('🎁 +'+c+' عملة'); }
    save(); updateUI();
  };
  document.body.appendChild(item);
  setTimeout(function(){ if (!caught) item.remove(); }, 30000);
}
setInterval(maybeSpawnChest, 60*1000);


// ===== Terms Modal (مرة واحدة) =====
(function(){
  var TKEY = 'cf_terms_v1';
  var acc = false;
  try { acc = (CFStore.get(TKEY) === 'yes'); } catch(e){}
  if (acc) return;
  var overlay = document.createElement('div');
  overlay.id = 'cfTermsOverlay';
  overlay.style.cssText = 'position:fixed;inset:0;z-index:99999;background:rgba(5,10,20,0.96);display:flex;align-items:center;justify-content:center;padding:16px;direction:rtl;font-family:system-ui,sans-serif;';
  overlay.innerHTML = '<div style="background:#0f1c33;border:2px solid #facc15;border-radius:16px;padding:16px;width:100%;max-width:340px;color:#e2e8f0;text-align:right">' +
    '<h2 style="margin:0 0 10px;text-align:center;color:#facc15;font-size:18px">📜 شروط الاستخدام</h2>' +
    '<div style="max-height:190px;overflow-y:auto;font-size:12px;line-height:1.7;color:#cbd5e1;background:#0b1220;padding:8px;border-radius:10px;border:1px solid #38bdf833">' +
      '<p style="margin:0 0 6px"><b>1.</b> Coin Farms لعبة ترفيهية، والمكافآت مكافآت مجتمعية وليست استثماراً ولا وعداً بعائد.</p>' +
      '<p style="margin:0 0 6px"><b>2.</b> عمري 18 سنة فأكثر، وأمثل نفسي فقط.</p>' +
      '<p style="margin:0 0 6px"><b>3.</b> أتحمل مسؤولية التحقق من قوانين بلدي، وأمتنع إذا كانت تمنع.</p>' +
      '<p style="margin:0 0 6px"><b>4.</b> ربط المحفظة والـClaim بمبادرة مني وبمحفظتي، والرسوم عليّ، ولا ضمانات لقيمة الرموز.</p>' +
      '<p style="margin:0 0 6px"><b>5.</b> يُمنع الغش/البوتات/الحسابات المتعددة ومخالفتها تؤدي للحظر.</p>' +
    '</div>' +
    '<div style="text-align:center;margin:8px 0;font-size:11px"><a href="terms.html" target="_blank" style="color:#38bdf8">اقرأ الشروط الكاملة</a></div>' +
    '<button id="cfTermsOk" style="width:100%;padding:12px;border-radius:12px;border:none;background:linear-gradient(90deg,#16a34a,#22c55e);color:#fff;font-weight:900;font-size:15px">✅ أوافق وأبدأ اللعب</button>' +
    '<button id="cfTermsNo" style="width:100%;padding:9px;margin-top:8px;border-radius:12px;border:none;background:#334155;color:#94a3b8;font-size:13px">❌ لا أوافق</button>' +
    '</div>';
  document.body.appendChild(overlay);
  document.getElementById('cfTermsOk').onclick = function(){
    try { CFStore.set(TKEY, 'yes'); } catch(e){}
    overlay.remove();
  };
  document.getElementById('cfTermsNo').onclick = function(){
    try { if (tg && tg.close) tg.close(); else alert('يجب الموافقة للعب'); } catch(e){}
  };
})();

// ===== تحميل السحابة + تشغيل =====
if (CFStore.init) {
  CFStore.init([KEY], function(){
    try {
      var s2 = JSON.parse(CFStore.get(KEY) || 'null');
      if (s2 && s2.score !== undefined) {
        score = Number(s2.score) || 0;
        tapPower = Number(s2.tapPower) || 1;
        maxEnergy = Number(s2.maxEnergy) || 500;
        energy = Math.min(Number(s2.energy) || maxEnergy, maxEnergy);
        totalXp = Number(s2.totalXp) || 0;
        spentXp = Number(s2.spentXp) || 0;
        lastEnergyTs = Number(s2.lastEnergyTs) || Date.now();
        if (Array.isArray(s2.plots) && s2.plots.length === 9) plots = s2.plots;
        if (s2.seedUnlocked) seedUnlocked = s2.seedUnlocked;
        if (s2.barn) barn = s2.barn;
        adsToday = Number(s2.adsToday) || 0;
        adsDate = s2.adsDate || '';
        adsBatch = Number(s2.adsBatch) || 0;
        nextBatch = Number(s2.nextBatch) || 0;
        channelDone = Boolean(s2.channelDone);
        if (s2.myLand !== undefined) myLand = s2.myLand;
        if (s2.snakeState) snakeState = s2.snakeState;
        channelDate = s2.channelDate || '';
        if (s2.dailyTasks) dailyTasks = s2.dailyTasks;
        if (s2.streak) streak = s2.streak;
        if (s2.golden) golden = s2.golden;
        if (s2.chest) chest = s2.chest;
        if (s2.goldenHour) goldenHour = s2.goldenHour;
        energyUps = (typeof s2.energyUps === 'number') ? s2.energyUps : energyUps;
      }
    } catch(e){}
    updateUI();
  });
}

tickEnergy();
updateUI();

window.onCrashLevelCleared = function(){ resetDailyTasksIfNeeded(); if (!dailyTasks.crashCleared) { dailyTasks.crashCleared = true; addXp(xpWithGolden(2,'crash')); updateStreakIfNeeded(); save(); updateUI(); showToast('🎁 +2 XP لمسح الكراش'); } };

setInterval(function(){
  var txt = document.getElementById('landAccum');
  if (!txt || !myLand) return;
  var lv = getLandLevel();
  if (!lv) return;
  var ms = Date.now() - (myLand.lastCollect || Date.now());
  var acc = Math.max(0, Math.floor(ms / 60000 * lv.income));
  txt.innerText = acc.toLocaleString();
  var btn = document.getElementById('landCollectBtn');
  if (btn) btn.disabled = acc < 10;
}, 3000);
