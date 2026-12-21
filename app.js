if(!window.CFStore){window.CFStore={get:function(k){return localStorage.getItem(k);},set:function(k,v){localStorage.setItem(k,v);},remove:function(k){localStorage.removeItem(k);},init:function(ks,cb){cb&&cb();},isCloud:function(){return false;}};}
var tg = window.Telegram && window.Telegram.WebApp ? window.Telegram.WebApp : null;
if (tg && tg.expand) tg.expand();
var WORKER_URL = '';
var BOT_USERNAME = 'Coinfarms_bot';
var CHANNEL_LINK = 'https://t.me/CoinFarmsChannel';
var user = tg && tg.initDataUnsafe && tg.initDataUnsafe.user ? tg.initDataUnsafe.user : null;
if (user && user.first_name) { var un=document.getElementById('userName'); var _c=(window.CFStore&&CFStore.isCloud&&CFStore.isCloud())?' ☁️':''; if(un) un.innerText='هلا '+user.first_name+' 🌱'+_c; }

var KEY = 'cf_clean_v50';
var saved = null; try { saved = JSON.parse(CFStore.get(KEY)||'null'); } catch(e){}
var score = saved ? Number(saved.score)||0 : 0;
var tapPower = saved ? Number(saved.tapPower)||1 : 1;
var maxEnergy = saved ? Number(saved.maxEnergy)||500 : 500;
var energy = saved ? Math.min(Number(saved.energy)||maxEnergy, maxEnergy) : maxEnergy;
var totalXp = saved ? Number(saved.totalXp)||0 : 0;
var spentXp = saved ? Number(saved.spentXp)||0 : 0;
var lastEnergyTs = saved ? Number(saved.lastEnergyTs)||Date.now() : Date.now();
var plots = saved && Array.isArray(saved.plots) && saved.plots.length===9 ? saved.plots : Array.from({length:9}, function(_,i){ return {unlocked:i<2, seed:null, plantedAt:0}; });
var seedUnlocked = saved && saved.seedUnlocked ? saved.seedUnlocked : {sprout:true};
var barn = saved && saved.barn ? saved.barn : {};
var adsToday = saved ? Number(saved.adsToday)||0 : 0;
var adsDate = saved ? saved.adsDate||'' : '';
var adsBatch = saved ? Number(saved.adsBatch)||0 : 0;
var nextBatch = saved ? Number(saved.nextBatch)||0 : 0;
var channelDone = saved ? Boolean(saved.channelDone) : false;
var selectedSeed = 'sprout';
var lastTap = 0;

var SEEDS = {
 sprout:{name:'شتلة',icon:'🌱',time:60,lv:1,uxp:0,plant:2,sell:3},
 corn:{name:'ذرة',icon:'🌽',time:180,lv:4,uxp:100,plant:5,sell:7},
 flower:{name:'عباد شمس',icon:'🌻',time:600,lv:7,uxp:500,plant:6,sell:9},
 tree:{name:'شجرة كوين',icon:'🌳',time:1200,lv:10,uxp:1000,plant:100,sell:125},
 strawberry:{name:'فراولة',icon:'🍓',time:1800,lv:15,uxp:2000,plant:150,sell:180},
 watermelon:{name:'بطيخ',icon:'🍉',time:3600,lv:20,uxp:4000,plant:300,sell:360},
 golden:{name:'شجرة ذهبية',icon:'🌟',time:7200,lv:25,uxp:8000,plant:500,sell:600}
};
Object.keys(SEEDS).forEach(function(k){ if(typeof seedUnlocked[k]!=='boolean') seedUnlocked[k]=(k==='sprout'); if(typeof barn[k]!=='number') barn[k]=0; });
var REQS = [null,null,{lv:2,xp:50},{lv:4,xp:100},{lv:7,xp:500},{lv:10,xp:1000},{lv:15,xp:2000},{lv:20,xp:4000},{lv:25,xp:8000}];

function xpNeed(lv){ return Math.floor(60*lv*Math.pow(1.15,lv-1)); }
function levelInfo(t){ var lv=1, rem=t; while(rem>=xpNeed(lv)){ rem-=xpNeed(lv); lv++; } return {lv:lv, rem:rem}; }
function spendableXp(){ return Math.max(0, totalXp - spentXp); }
function save(){ try{ CFStore.set(KEY, JSON.stringify({score:score,tapPower:tapPower,maxEnergy:maxEnergy,energy:energy,totalXp:totalXp,spentXp:spentXp,lastEnergyTs:lastEnergyTs,plots:plots,seedUnlocked:seedUnlocked,barn:barn,adsToday:adsToday,adsDate:adsDate,adsBatch:adsBatch,nextBatch:nextBatch,channelDone:channelDone,savedAt:Date.now()})); }catch(e){} }
function showToast(m){ if(tg && tg.showAlert) tg.showAlert(m); else alert(m); }
function showFloating(x,y,t,c){ var d=document.createElement('div'); d.className='floating-text'; d.innerText=t; if(c)d.style.color=c; d.style.left=x+'px'; d.style.top=y+'px'; document.body.appendChild(d); setTimeout(function(){ d.remove(); },700); }
function addXp(n){ var b=levelInfo(totalXp).lv; totalXp += Math.floor(n); var a=levelInfo(totalXp).lv; if(a>b && typeof playSound==='function') playSound('levelup'); save(); updateUI(); }

function getTapCost(){ return Math.floor(100*Math.pow(2.1,tapPower-1)); }
function getEnergyCost(){ return Math.floor(500*Math.pow(2.3,Math.floor((maxEnergy-500)/250))); }
function refillCost(){ return Math.max(300,(maxEnergy-energy)*2); }

function buySeed(key){
 var s=SEEDS[key];
 if(seedUnlocked[key]){ selectedSeed=key; renderSeeds(); return; }
 var lv=levelInfo(totalXp).lv;
 if(lv<s.lv){ showToast('تحتاج المستوى '+s.lv); return; }
 if(spendableXp()<s.uxp){ showToast('تحتاج '+s.uxp+' XP'); return; }
 spentXp+=s.uxp; seedUnlocked[key]=true; selectedSeed=key; if(typeof playSound==='function') playSound('money'); save(); updateUI(); showToast('تم فتح '+s.name+' ✅');
}

function renderSeeds(){
 var sb=document.getElementById('seedBar'); if(!sb) return; sb.innerHTML='';
 Object.keys(SEEDS).forEach(function(key){
  var s=SEEDS[key], unlocked=Boolean(seedUnlocked[key]);
  var btn=document.createElement('button');
  btn.className='seed-btn'+(selectedSeed===key&&unlocked?' selected':'');
  if(!unlocked){ btn.innerHTML='🔒 '+s.name+'<small>Lv.'+s.lv+' • '+s.uxp+' XP</small>'; btn.style.opacity='0.65'; }
  else { btn.innerHTML=s.icon+' '+s.name+'<small>زرع: '+s.plant+' XP • بيع: '+s.sell+' XP</small>'; }
  btn.onclick=function(){ if(unlocked){ selectedSeed=key; renderSeeds(); } else buySeed(key); };
  sb.appendChild(btn);
 });
}

function renderFarm(){
 var fg=document.getElementById('farmGrid'); if(!fg) return; fg.innerHTML='';
 var now=Date.now(), info=levelInfo(totalXp), xp=spendableXp();
 plots.forEach(function(plot,idx){
  var div=document.createElement('div');
  div.className='plot'+(!plot.unlocked?' locked':'');
  if(!plot.unlocked){
   var req=REQS[idx]||{lv:25,xp:8000};
   div.innerHTML='🔒<div style="font-size:10px;color:#facc15">Lv.'+req.lv+'</div><div style="font-size:9px">'+req.xp+' XP</div>';
   div.onclick=function(){
    if(info.lv<req.lv){ showToast('تحتاج المستوى '+req.lv); return; }
    if(xp<req.xp){ showToast('تحتاج '+req.xp+' XP'); return; }
    spentXp+=req.xp; plot.unlocked=true; if(typeof playSound==='function') playSound('money'); save(); updateUI(); showToast('تم فتح الحوض ✅');
   };
  } else if(!plot.seed){
   div.innerHTML='➕';
   div.onclick=function(){
    var s=SEEDS[selectedSeed];
    if(!seedUnlocked[selectedSeed]){ showToast('اختر بذرة مفتوحة'); return; }
    if(spendableXp()<s.plant){ showToast('تحتاج '+s.plant+' XP للزراعة'); return; }
    spentXp+=s.plant; plot.seed=selectedSeed; plot.plantedAt=Date.now(); if(typeof playSound==='function') playSound('plant'); save(); updateUI();
   };
  } else {
   var s=SEEDS[plot.seed], elapsed=Math.floor((now-plot.plantedAt)/1000), left=s.time-elapsed;
   if(left>0) div.innerHTML=s.icon+'<div class="timer">'+left+'ث</div>';
   else {
    div.innerHTML=s.icon+'<div class="ready-label">احصد!</div>';
    div.onclick=function(){ barn[plot.seed]=(barn[plot.seed]||0)+1; plot.seed=null; plot.plantedAt=0; if(typeof playSound==='function') playSound('harvest'); save(); updateUI(); showFloating(window.innerWidth/2,window.innerHeight/2,'+1 '+s.name,'#4ade80'); };
   }
  }
  fg.appendChild(div);
 });
}

function sellCrop(key){
 var s=SEEDS[key], c=barn[key]||0; if(c<=0) return;
 var gain=c*s.sell; totalXp+=gain; barn[key]=0; if(typeof playSound==='function') playSound('money'); save(); updateUI(); showFloating(window.innerWidth/2,window.innerHeight/2,'+'+gain+' XP','#c084fc');
}

function renderMarket(){
 var cm=document.getElementById('coinsMarket'); if(!cm) return; cm.innerHTML='';
 var t=document.createElement('div'); t.className='section-title';
 var line='🏪 المخزن:'; Object.keys(SEEDS).forEach(function(k){ line+=' '+SEEDS[k].icon+' '+(barn[k]||0)+' |'; }); t.innerText=line; cm.appendChild(t);
 Object.keys(SEEDS).forEach(function(key){
  var s=SEEDS[key], c=barn[key]||0;
  var card=document.createElement('div'); card.className='card';
  card.innerHTML='<div><h3>'+s.icon+' بيع '+s.name+'</h3><p>المخزن: '+c+' • زرع: '+s.plant+' XP • بيع: '+s.sell+' XP</p></div><button '+(c<=0?'disabled':'')+'>بيع ('+c+')</button>';
  card.querySelector('button').onclick=function(){ sellCrop(key); };
  cm.appendChild(card);
 });
 var ut=document.createElement('div'); ut.className='section-title'; ut.innerText='⚡ الترقيات (عملات)'; cm.appendChild(ut);
 var ups=[
  {t:'ترقية قوة النقرة (+1)',d:'تزيد العملات لكل نقرة',c:getTapCost(),dis:score<getTapCost(),a:function(){ score-=getTapCost(); tapPower++; if(typeof playSound==='function') playSound('money'); save(); updateUI(); }},
  {t:'ترقية سعة الطاقة (+250)',d:'تزيد الحد الأقصى',c:getEnergyCost(),dis:score<getEnergyCost()||maxEnergy>=3000,a:function(){ score-=getEnergyCost(); maxEnergy+=250; energy=maxEnergy; if(typeof playSound==='function') playSound('money'); save(); updateUI(); }},
  {t:'تعبئة الطاقة فوراً',d:'تعبئة كاملة',c:refillCost(),dis:score<refillCost()||energy>=maxEnergy,a:function(){ score-=refillCost(); energy=maxEnergy; if(typeof playSound==='function') playSound('money'); save(); updateUI(); }}
 ];
 ups.forEach(function(u){
  var card=document.createElement('div'); card.className='card';
  card.innerHTML='<div><h3>'+u.t+'</h3><p>'+u.d+'</p></div><button '+(u.dis?'disabled':'')+'>'+u.c+'</button>';
  card.querySelector('button').onclick=u.a; cm.appendChild(card);
 });
 var rc=document.createElement('div'); rc.className='card';
 rc.innerHTML='<div><h3>🔄 إعادة ضبط</h3><p>تصفير الكل</p></div><button style="background:#b91c1c">تصفير</button>';
 rc.querySelector('button').onclick=function(){ CFStore.remove(KEY); setTimeout(function(){ location.reload(); }, 600); }; cm.appendChild(rc);
}
function renderTasks(){
 var tl=document.getElementById('tasksList'); if(!tl) return; tl.innerHTML='';
 var d=new Date(), today=d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();
 if(adsDate!==today){ adsDate=today; adsToday=0; adsBatch=0; nextBatch=0; save(); }
 var now=Date.now(), st='', dis=false;
 if(adsToday>=9){ st='وصلت الحد اليومي (9/9)'; dis=true; }
 else if(nextBatch>now){ st='الدفعة الجاية بعد '+Math.ceil((nextBatch-now)/60000)+' دقيقة'; dis=true; }
 else { st='متبقي بالدفعة: '+(3-adsBatch)+' • اليوم: '+adsToday+'/9'; }
 var c1=document.createElement('div'); c1.className='card';
 c1.innerHTML='<div><h3>📺 مشاهدة إعلان (+5 XP)</h3><p>'+st+'</p></div><button '+(dis?'disabled':'')+'>مشاهدة</button>';
 c1.querySelector('button').onclick=watchAd; tl.appendChild(c1);
 var c2=document.createElement('div'); c2.className='card';
 c2.innerHTML='<div><h3>📢 الاشتراك بالقناة (+15 XP)</h3><p>'+(channelDone?'تم ✅':'اشترك ثم استلم')+'</p></div><button class="blue" '+(channelDone?'disabled':'')+'>'+(channelDone?'تم':'اشتراك')+'</button>';
 c2.querySelector('button').onclick=function(){
  if(channelDone) return;
  if(tg && tg.openTelegramLink) tg.openTelegramLink(CHANNEL_LINK); else window.open(CHANNEL_LINK,'_blank');
  setTimeout(function(){ if(!channelDone){ channelDone=true; addXp(15); save(); updateUI(); showToast('+15 XP'); } },1500);
 };
 tl.appendChild(c2);
}

function watchAd(){
 var modal=document.getElementById('adModal'), cd=document.getElementById('adCountdown'), cb=document.getElementById('closeAdBtn');
 if(!modal) return;
 modal.classList.add('open'); var sec=5; cb.disabled=true; cb.innerText='انتظر '+sec+'ث...'; cd.innerText='شاهد الإعلان للحصول على +5 XP';
 var timer=setInterval(function(){ sec--; if(sec<=0){ clearInterval(timer); cb.disabled=false; cb.innerText='استلام +5 XP'; cd.innerText='اكتمل!'; } else cb.innerText='انتظر '+sec+'ث...'; },1000);
 cb.onclick=function(){ if(cb.disabled) return; modal.classList.remove('open'); adsToday++; adsBatch++; if(adsBatch>=3) nextBatch=Date.now()+7*3600*1000; addXp(5); save(); updateUI(); showToast('+5 XP'); };
}

function renderInvite(){
 var box=document.getElementById('refLinkBox'); if(!box) return;
 var id=user&&user.id?String(user.id):'user_12345';
 box.innerText='https://t.me/'+BOT_USERNAME+'?start='+id;
}

var views={tap:document.getElementById('tapView'),farm:document.getElementById('farmView'),market:document.getElementById('marketView'),tasks:document.getElementById('tasksView'),invite:document.getElementById('inviteView')};
var navBtns={tap:document.getElementById('navTap'),farm:document.getElementById('navFarm'),market:document.getElementById('navMarket'),tasks:document.getElementById('navTasks'),invite:document.getElementById('navInvite')};
function switchView(n){
 Object.keys(views).forEach(function(k){ if(views[k]) views[k].classList.toggle('active',k===n); if(navBtns[k]) navBtns[k].classList.toggle('active',k===n); });
 if(n==='farm') renderFarm(); if(n==='market') renderMarket(); if(n==='tasks') renderTasks(); if(n==='invite') renderInvite();
}
Object.keys(navBtns).forEach(function(k){ if(navBtns[k]) navBtns[k].onclick=function(){ switchView(k); }; });
var tc=document.getElementById('tabCoins'), ts=document.getElementById('tabStars');
function openStarsTab(){
  if(ts) ts.classList.add('active');
  if(tc) tc.classList.remove('active');
  var sm=document.getElementById('starsMarket'), cm=document.getElementById('coinsMarket');
  if(sm) sm.style.display='flex';
  if(cm) cm.style.display='none';
  renderStars();
}
function openCoinsTab(){
  if(tc) tc.classList.add('active');
  if(ts) ts.classList.remove('active');
  var sm=document.getElementById('starsMarket'), cm=document.getElementById('coinsMarket');
  if(cm) cm.style.display='flex';
  if(sm) sm.style.display='none';
  renderMarket();
}
if(ts) ts.onclick=openStarsTab;
if(tc) tc.onclick=openCoinsTab;

function updateUI(){
 var info=levelInfo(totalXp);
 var el=document.getElementById('score'); if(el) el.innerText=Math.floor(score);
 el=document.getElementById('energy'); if(el) el.innerText=Math.floor(energy);
 el=document.getElementById('xpView'); if(el) el.innerText=spendableXp();
 el=document.getElementById('levelView'); if(el) el.innerText=info.lv;
 el=document.getElementById('vipView'); if(el) el.innerText='لا';
 el=document.getElementById('xpBar'); if(el) el.style.width=Math.min(100,(info.rem/xpNeed(info.lv))*100)+'%';
 el=document.getElementById('tapPowerView'); if(el) el.innerText=tapPower;
 renderSeeds(); renderFarm(); renderMarket(); renderStars(); renderTasks(); renderInvite();
}

var tapBtn=document.getElementById('tapBtn');
if(tapBtn) tapBtn.addEventListener('click',function(e){
 var now=Date.now(); if(now-lastTap<120) return; lastTap=now;
 if(energy<1) return;
 score+=tapPower; energy-=1; if(typeof playSound==='function') playSound('coin'); save(); updateUI();
 var r=tapBtn.getBoundingClientRect();
 showFloating(e.clientX||r.left+r.width/2, e.clientY||r.top+r.height/2, '+'+tapPower);
});

function tickEnergy(){
 var now=Date.now(), sec=Math.floor((now-lastEnergyTs)/1000);
 if(sec>=2){ var gain=Math.floor(sec/2); lastEnergyTs+=gain*2000; energy=Math.min(maxEnergy,energy+gain); save(); updateUI(); }
}
setInterval(tickEnergy,1000);

function spawnEvent(){
 if(document.querySelector('.event-item')) return;
 var item=document.createElement('div'); item.className='event-item'; item.innerText=Math.random()>0.5?'🌱':'🪙';
 var pad=70, x=pad+Math.random()*(window.innerWidth-pad*2), y=pad+Math.random()*(window.innerHeight-pad*3);
 item.style.left=x+'px'; item.style.top=y+'px'; var caught=false;
 item.onclick=function(){ caught=true; score+=180; addXp(1); updateUI(); showFloating(x,y,'+1 XP','#c084fc'); item.remove(); };
 document.body.appendChild(item); setTimeout(function(){ if(!caught) item.remove(); },2000);
}
setInterval(spawnEvent,5*60*1000);

/* init moved to end */

// ===== متجر النجوم (على اليمين) =====
var STAR_PACKS = [
  { id:'s15',  stars:15,  title:'باقة البداية',   desc:'10,000 عملة + 30 XP + فتح حوض إضافي' },
  { id:'s50',  stars:50,  title:'باقة VIP',       desc:'50,000 عملة + 100 XP + VIP 24 ساعة' },
  { id:'s150', stars:150, title:'باقة الذهب',     desc:'200,000 عملة + 300 XP + VIP + فتح البذور المتاحة' },
  { id:'s300', stars:300, title:'المزرعة الأسطورية', desc:'500,000 عملة + 1000 XP + VIP دائم' }
];

function grantStarPack(p){
  if (p.id === 's15') {
    score += 10000; totalXp += 30;
    var locked = plots.findIndex(function(pl){ return !pl.unlocked; });
    if (locked !== -1) plots[locked].unlocked = true;
  } else if (p.id === 's50') {
    score += 50000; totalXp += 100;
  } else if (p.id === 's150') {
    score += 200000; totalXp += 300;
    var lv = levelInfo(totalXp).lv;
    Object.keys(SEEDS).forEach(function(k){ if (SEEDS[k].lv <= lv) seedUnlocked[k] = true; });
  } else if (p.id === 's300') {
    score += 500000; totalXp += 1000;
    Object.keys(SEEDS).forEach(function(k){ seedUnlocked[k] = true; });
    plots.forEach(function(pl){ pl.unlocked = true; });
  }
  save(); updateUI();
}


function payStars(p){
  if (WORKER_URL) {
    fetch(WORKER_URL + '/api/invoice?pack=' + encodeURIComponent(p.id))
      .then(function(r){ return r.json(); })
      .then(function(d){
        if (d && d.url && tg && tg.openInvoice) {
          tg.openInvoice(d.url, function(status){
            if (status === 'paid') {
              if (tg.showAlert) tg.showAlert('تم الدفع ✅ شكراً لدعمك!');
            } else if (status === 'cancelled') {
              if (tg.showAlert) tg.showAlert('تم إلغاء الدفع');
            } else {
              if (tg.showAlert) tg.showAlert('الدفع غير مكتمل');
            }
          });
        } else {
          if (tg.showAlert) tg.showAlert('تعذر إنشاء فاتورة الدفع');
        }
      })
      .catch(function(){ if (tg.showAlert) tg.showAlert('خطأ اتصال بالسيرفر'); });
  } else {
    if (tg.showAlert) tg.showAlert('💳 الدفع الحقيقي بالنجوم راح يتفعل بعد ربط بوت السيرفر (الخطوة الجاية).
حالياً الباقات مقفلة وما تنطي مكافآت مجانية.');
    else alert('الدفع بالنجوم يتفعل بعد ربط السيرفر');
  }
}

function renderStars(){
  var sm = document.getElementById('starsMarket');
  if (!sm) return;
  sm.innerHTML = '';
  var head = document.createElement('div');
  head.className = 'section-title';
  head.innerHTML = '⭐ ادعم المزرعة واحصل على مكافآت فورية!';
  sm.appendChild(head);
  STAR_PACKS.forEach(function(p){
    var card = document.createElement('div');
    card.className = 'card star-card';
    card.innerHTML = '<div><h3>⭐ ' + p.title + '</h3><p>' + p.desc + '</p></div>' +
      '<button class="star">' + p.stars + ' ⭐</button>';
    card.querySelector('button').onclick = function(){ payStars(p); };
    sm.appendChild(card);
  });
}


tickEnergy();
updateUI();

// ===== تحميل السحابة (Telegram CloudStorage) =====
if (window.CFStore && CFStore.init) {
  CFStore.init([KEY], function () {
    var s2 = null;
    try { s2 = JSON.parse(CFStore.get(KEY) || 'null'); } catch (e) {}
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
      updateUI();
    }
  });
}

// ===== Terms Modal (الوحيدة) =====
(function(){
  var KEY = 'cf_terms_v1';
  var acc = false;
  try { acc = ((window.CFStore ? CFStore.get(KEY) : localStorage.getItem(KEY)) === 'yes'); } catch(e){}
  if (acc) return;

  var overlay = document.createElement('div');
  overlay.id = 'cfTermsOverlay';
  overlay.style.cssText = 'position:fixed;inset:0;z-index:99999;background:rgba(5,10,20,0.96);display:flex;align-items:center;justify-content:center;padding:16px;direction:rtl;font-family:system-ui,sans-serif;';
  overlay.innerHTML = '<div style="background:#0f1c33;border:2px solid #facc15;border-radius:16px;padding:16px;width:100%;max-width:340px;color:#e2e8f0;text-align:right;box-shadow:0 0 30px rgba(0,0,0,.8)">' +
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
    try { if (window.CFStore) CFStore.set(KEY, 'yes'); else localStorage.setItem(KEY, 'yes'); } catch(e){}
    overlay.remove();
  };
  document.getElementById('cfTermsNo').onclick = function(){
    try { if (window.Telegram && Telegram.WebApp && Telegram.WebApp.close) Telegram.WebApp.close(); else alert('يجب الموافقة على الشروط للعب.'); } catch(e){}
  };
})();
