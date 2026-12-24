(function(){
  'use strict';
  var WIN = window;
  var KEY_KING = 'cf_snake_king';
  var style = document.createElement('style');
  style.textContent = '#snakeView{position:relative;padding:0;overflow:hidden;background:#0a1628}#snakeCanvas{display:block;position:absolute;inset:0;touch-action:none}#snakeHud{position:absolute;top:8px;left:8px;display:flex;gap:6px;z-index:5;pointer-events:none}#snakeHud>div{background:#000c;padding:5px 10px;border-radius:10px;font-weight:900;font-size:13px;border:1px solid #facc1566}#snakeCoins{color:#facc15}#snakeKills{color:#f87171}#snakeBoard{position:absolute;top:8px;right:8px;background:#000c;border:1px solid #facc1566;border-radius:10px;padding:6px 8px;font-size:11px;color:#e2e8f0;min-width:110px;max-width:160px;z-index:5}#snakeBoard .row{display:flex;justify-content:space-between;gap:6px;padding:1px 0}#snakeBoard .row.me{color:#facc15;font-weight:900}#snakeBoard .crown{color:#facc15;margin-left:2px}#snakeAnnounce{position:fixed;top:70px;left:50%;transform:translateX(-50%);background:#000e;color:#facc15;padding:10px 18px;border-radius:14px;font-weight:900;font-size:14px;border:2px solid #facc15;z-index:99998;text-align:center;pointer-events:none;animation:snakeAnn 3.5s ease-out forwards;max-width:90vw}@keyframes snakeAnn{0%{opacity:0;transform:translateX(-50%) scale(.5)}12%{opacity:1;transform:translateX(-50%) scale(1.05)}20%{transform:translateX(-50%) scale(1)}80%{opacity:1}100%{opacity:0}}#snakeStart{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;background:rgba(5,10,20,.94);z-index:15;padding:20px;text-align:center}#snakeStart h2{color:#facc15;margin:0 0 8px;font-size:22px}#snakeStart p{color:#cbd5e1;font-size:13px;margin:4px 0}#snakeStart .btn{margin-top:12px;padding:12px 28px;border-radius:12px;border:none;background:linear-gradient(90deg,#16a34a,#22c55e);color:#fff;font-weight:900;font-size:15px;cursor:pointer;min-width:200px}#snakeStart .btn:disabled{background:#334155;color:#94a3b8;cursor:default}#snakeStart .shop{margin-top:12px;display:flex;flex-direction:column;gap:6px;width:100%;max-width:260px}#snakeStart .shop-btn{padding:9px;border-radius:10px;border:1px solid #facc1566;background:#0f1c33;color:#facc15;font-weight:900;cursor:pointer;font-size:12px}#snakeStart .shield-info{color:#38bdf8;font-size:12px;margin-top:8px;font-weight:bold}#kingBar{position:sticky;top:0;z-index:500;background:linear-gradient(90deg,#78350f,#f59e0b,#facc15,#f59e0b,#78350f);background-size:200% 100%;color:#422006;padding:5px 10px;font-weight:900;font-size:12px;text-align:center;border-bottom:2px solid #fef08a;box-shadow:0 2px 10px #facc1577;cursor:pointer;animation:kingGlow 3s linear infinite}#kingBar .crown{display:inline-block;animation:kingCrown 1s ease-in-out infinite alternate}@keyframes kingGlow{0%{background-position:0% 50%}100%{background-position:200% 50%}}@keyframes kingCrown{from{transform:scale(1) rotate(-5deg)}to{transform:scale(1.2) rotate(5deg)}}#navSnake{font-size:8.5px!important;padding:6px 0!important}';
  document.head.appendChild(style);

  var nav = document.querySelector('.nav');
  var navSnake = document.createElement('button');
  navSnake.id = 'navSnake'; navSnake.innerText = '🐍 الحلبة';
  if (nav) nav.insertBefore(navSnake, nav.firstChild);

  var content = document.querySelector('.content');
  var view = document.createElement('div');
  view.id = 'snakeView'; view.className = 'view';
  view.innerHTML = '<canvas id="snakeCanvas"></canvas><div id="snakeHud"><div id="snakeCoins">🪙 0</div><div id="snakeKills">💀 0</div></div><div id="snakeBoard"></div><div id="snakeStart"></div>';
  if (content) content.appendChild(view);

  var kingBar = document.createElement('div'); kingBar.id = 'kingBar'; kingBar.style.display = 'none';
  if (content) content.insertBefore(kingBar, content.firstChild);
  kingBar.onclick = function(){ if (WIN.switchView) WIN.switchView('snake'); };

  if (WIN.views) WIN.views.snake = view;
  if (WIN.navBtns) WIN.navBtns.snake = navSnake;
  navSnake.onclick = function(){ if (WIN.switchView) WIN.switchView('snake'); };

  var canvas = document.getElementById('snakeCanvas');
  var ctx = canvas.getContext('2d');
  var W = 0, H = 0, DPR = Math.min(2, WIN.devicePixelRatio || 1);
  var WORLD_W = 2400, WORLD_H = 2400, SCALE = 0.55;
  var camera = { x: WORLD_W/2, y: WORLD_H/2 };
    var JOY_R=60, JOY_KNOB=JOY_R*0.40, JOY_DEAD=0.12;
  var joyActive=false, joyTouchId=null;
  var joyBX=0, joyBY=0, joyKX=0, joyKY=0, joyDx=0, joyDy=0;

  function beginJoy(tx,ty){
    var m=JOY_R+8;
    if(tx<m) tx=m;
    if(tx>W-m) tx=W-m;
    if(ty<m) ty=m;
    if(ty>H-m) ty=H-m;
    joyBX=tx; joyBY=ty; joyKX=0; joyKY=0; joyDx=0; joyDy=0;
    joyActive=true;
  }
  function setJoyFromTouch(tx,ty){
    var dx=tx-joyBX, dy=ty-joyBY;
    var d=Math.sqrt(dx*dx+dy*dy);
    var maxR=JOY_R*1.15;
    if(d>maxR){ dx=dx/d*maxR; dy=dy/d*maxR; d=maxR; }
    joyKX=dx; joyKY=dy;
    if(d<JOY_R*JOY_DEAD){ joyDx=0; joyDy=0; return; }
    joyDx=dx/d; joyDy=dy/d;
  }
  function drawJoy(){
    if(!joyActive||!player||!player.alive) return;
    ctx.save();
    // الحلقة الخارجية
    ctx.globalAlpha=0.28; ctx.fillStyle='#ffffff';
    ctx.beginPath(); ctx.arc(joyBX,joyBY,JOY_R,0,Math.PI*2); ctx.fill();
    ctx.globalAlpha=0.85; ctx.strokeStyle='#facc15'; ctx.lineWidth=3;
    ctx.beginPath(); ctx.arc(joyBX,joyBY,JOY_R,0,Math.PI*2); ctx.stroke();
    // خط الاتجاه
    if(joyDx!==0||joyDy!==0){
      ctx.globalAlpha=0.55; ctx.strokeStyle='#22c55e'; ctx.lineWidth=4;
      ctx.beginPath(); ctx.moveTo(joyBX,joyBY);
      ctx.lineTo(joyBX+joyDx*JOY_R, joyBY+joyDy*JOY_R); ctx.stroke();
    }
    // المقبض
    ctx.globalAlpha=0.95; ctx.fillStyle='#facc15';
    ctx.beginPath(); ctx.arc(joyBX+joyKX, joyBY+joyKY, JOY_KNOB, 0, Math.PI*2); ctx.fill();
    ctx.strokeStyle='#ffffff'; ctx.lineWidth=2; ctx.stroke();
    ctx.restore();
  }  var BOT_NAMES = ['أحمد','محمد','علي','يوسف','حسن','حسين','زينب','مريم','سارة','نور','ليلى','رنا','كرار','حيدر','جعفر','باقر','مصطفى','عمر','خالد','فهد','سلطان','تركي','ناصر','سلمان'];
  var BOT_COLORS = ['#ef4444','#f59e0b','#10b981','#3b82f6','#8b5cf6','#ec4899','#06b6d4','#84cc16','#f97316','#a855f7'];
  var PLAYER_COLOR = '#22c55e';
  var FOOD_SIZES = [{r:4,val:1,c:.65},{r:6,val:5,c:.25},{r:9,val:20,c:.08},{r:12,val:50,c:.02}];
  var FOOD_COLORS = ['#facc15','#f59e0b','#fbbf24','#fde047'];
  var SKINS = [{id:'green',name:'🌿 أخضر',color:'#22c55e'},{id:'red',name:'🔥 أحمر',color:'#ef4444'},{id:'blue',name:'💧 أزرق',color:'#3b82f6'},{id:'purple',name:'💜 بنفسجي',color:'#a855f7'},{id:'gold',name:'⚡ ذهبي',color:'#facc15'},{id:'cyan',name:'❄️ سماوي',color:'#06b6d4'},{id:'pink',name:'🌸 وردي',color:'#ec4899'},{id:'orange',name:'🍊 برتقالي',color:'#f97316'}];
  function getPlayerColor(){ var sid='green'; try{ sid=(WIN.snakeState&&WIN.snakeState.skin)||'green'; }catch(e){} for(var i=0;i<SKINS.length;i++) if(SKINS[i].id===sid) return SKINS[i].color; return SKINS[0].color; }
  function rand(a,b){ return a + Math.random()*(b-a); }
  function d2(ax,ay,bx,by){ var dx=ax-bx, dy=ay-by; return dx*dx+dy*dy; }
  function esc(s){ return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
  function makeSnake(x,y,angle,color,name,isPlayer){
    var r0=isPlayer?9:8, sp=r0*1.4, sg=[];
    for(var ii=1;ii<=15;ii++) sg.push({x:x-Math.cos(angle)*sp*ii, y:y-Math.sin(angle)*sp*ii});
    return {x:x,y:y,angle:angle,speed:isPlayer?2.3:1.9,radius:r0,color:color,name:name,isPlayer:isPlayer,alive:true,segments:sg,length:15,sessionCoins:0,kills:0,turnRate:isPlayer?0.13:0.05,aiNextChange:0};
  }
  function updateSnake(s){
    if(!s.alive)return;
    s.x += Math.cos(s.angle)*s.speed;
    s.y += Math.sin(s.angle)*s.speed;
    if(s.x<0||s.x>WORLD_W||s.y<0||s.y>WORLD_H){ killSnake(s); return; }
    var spacing = s.radius * 1.4;
    var last = s.segments[0];
    if(!last || d2(last.x,last.y,s.x,s.y) >= spacing*spacing){
      s.segments.unshift({x:s.x,y:s.y});
      var maxSegs = Math.max(6, Math.floor(s.length));
      while(s.segments.length > maxSegs) s.segments.pop();
    }
  }

  function killSnake(s){
    if(!s.alive)return;
    s.alive = false;
    if(s.isPlayer){
      var wasShield = WIN.snakeState && WIN.snakeState.shieldUntil > Date.now();
      var lastCoins = s.sessionCoins;
      if(wasShield){
        pendingKeptCoins = lastCoins;
        WIN.snakeState.shieldUntil = Math.max(Date.now(), WIN.snakeState.shieldUntil - 10*60*1000);
        if(WIN.snakeState.shieldUntil <= Date.now()){ WIN.snakeState.shieldUntil = 0; WIN.snakeState.shieldType = ''; }
        if (WIN.save) WIN.save();
        player = null;
        setTimeout(function(){ if(running) showRespawn(lastCoins, true); }, 300);
      } else {
        var drop = Math.floor(lastCoins * 0.7);
        if(drop > 0){
          var n = Math.min(20, Math.max(3, Math.ceil(drop/8))), per = Math.floor(drop/n);
          for(var i=0;i<n;i++){
            var seg = s.segments[Math.floor(i*s.segments.length/n)] || {x:s.x,y:s.y};
            foods.push({x:seg.x+rand(-15,15),y:seg.y+rand(-15,15),r:8+Math.min(8,per/5),val:per,color:'#facc15',special:true});
          }
        }
        player = null;
        setTimeout(function(){ if(running) showRespawn(0, false); }, 300);
      }
    } else {
      var dropB = Math.floor(s.sessionCoins * 0.7);
      if(dropB > 0){
        var nb = Math.min(15, Math.max(2, Math.ceil(dropB/8))), perB = Math.floor(dropB/nb);
        for(var i=0;i<nb;i++){
          var segB = s.segments[Math.floor(i*s.segments.length/nb)] || {x:s.x,y:s.y};
          foods.push({x:segB.x+rand(-15,15),y:segB.y+rand(-15,15),r:6+Math.min(8,perB/5),val:perB,color:'#f59e0b',special:true});
        }
      }
    }
  }

  function spawnFood(n){
    for(var i=0;i<n;i++){
      var roll = Math.random(), acc = 0, chosen = FOOD_SIZES[0];
      for(var j=0;j<FOOD_SIZES.length;j++){ acc += FOOD_SIZES[j].c; if(roll < acc){ chosen = FOOD_SIZES[j]; break; } }
      foods.push({x:rand(30,WORLD_W-30),y:rand(30,WORLD_H-30),r:chosen.r,val:chosen.val,color:FOOD_COLORS[Math.floor(Math.random()*FOOD_COLORS.length)],special:false});
    }
  }
  function spawnBot(){
    var name = BOT_NAMES[Math.floor(Math.random()*BOT_NAMES.length)];
    var color = BOT_COLORS[Math.floor(Math.random()*BOT_COLORS.length)];
    snakes.push(makeSnake(rand(100,WORLD_W-100), rand(100,WORLD_H-100), rand(0,Math.PI*2), color, name, false));
  }
  function respawnBots(){
    var aliveBots = 0;
    for(var i=0;i<snakes.length;i++) if(snakes[i].alive && !snakes[i].isPlayer) aliveBots++;
    while(aliveBots < 24){ spawnBot(); aliveBots++; }
    snakes = snakes.filter(function(s){ return s.alive; });
  }

  function updateAI(s){
    if(!s.alive || s.isPlayer) return;
    var now = Date.now(), target = s.angle;
    var nearest = null, minD = 200*200;
    for(var i=0;i<foods.length;i++){
      var dd = d2(s.x,s.y,foods[i].x,foods[i].y);
      if(dd < minD){ minD = dd; nearest = foods[i]; }
    }
    if(nearest) target = Math.atan2(nearest.y - s.y, nearest.x - s.x);
    var m = 120;
    if(s.x < m) target = Math.atan2(0,1);
    else if(s.x > WORLD_W-m) target = Math.atan2(0,-1);
    if(s.y < m) target = Math.atan2(1,0);
    else if(s.y > WORLD_H-m) target = Math.atan2(-1,0);
    var lookX = s.x + Math.cos(s.angle)*50, lookY = s.y + Math.sin(s.angle)*50;
    var danger = false;
    for(var j=0;j<snakes.length && !danger;j++){
      var other = snakes[j];
      if(other === s || !other.alive) continue;
      var chk = Math.min(6, other.segments.length);
      for(var k=0;k<chk;k++){
        var seg = other.segments[k];
        var rr = s.radius + other.radius + 25;
        if(d2(lookX,lookY,seg.x,seg.y) < rr*rr){ danger = true; break; }
      }
    }
    if(danger){ target = s.angle + (Math.random()>0.5?0.7:-0.7); s.aiNextChange = now + 500; }
    var diff = target - s.angle;
    while(diff > Math.PI) diff -= Math.PI*2;
    while(diff < -Math.PI) diff += Math.PI*2;
    var mt = s.turnRate;
    if(diff > mt) diff = mt;
    if(diff < -mt) diff = -mt;
    s.angle += diff;
  }

  function checkCollisions(){
    for(var i=0;i<snakes.length;i++){
      var a=snakes[i]; if(!a.alive) continue;
      for(var j=0;j<snakes.length;j++){
        if(i===j) continue; var b=snakes[j]; if(!b.alive) continue;
        var hhR=a.radius+b.radius;
        if(d2(a.x,a.y,b.x,b.y)<hhR*hhR){ killSnake(a); killSnake(b); break; }
        for(var k=0;k<b.segments.length;k++){
          var seg=b.segments[k], rr=a.radius+b.radius;
          if(d2(a.x,a.y,seg.x,seg.y)<rr*rr){
            if(a.alive){ b.kills++; if(b.isPlayer&&a!==b){ kills++; if(WIN.playSound) try{WIN.playSound('kill');}catch(e){} } killSnake(a); }
            break;
          }
        }
      }
    }
    for(var i=0;i<snakes.length;i++){
      var s=snakes[i]; if(!s.alive) continue;
      for(var j=foods.length-1;j>=0;j--){
        var f=foods[j], rr=s.radius+f.r;
        if(d2(s.x,s.y,f.x,f.y)<rr*rr){
          s.sessionCoins+=f.val;
          if(s.isPlayer&&WIN.playSound) try{WIN.playSound('coin');}catch(e){}
          var gr = f.special ? 1 : (f.val>=20 ? 1 : (f.val>=5 ? 0.5 : 0.25));
          s.length = Math.min(80, s.length + gr);
          foods.splice(j,1);
        }
      }
    }
  }

  function getLB(){
    return snakes.filter(function(s){ return s.alive; }).sort(function(a,b){ return b.sessionCoins - a.sessionCoins; }).slice(0,10);
  }
  function getMyRank(){
    if(!player || !player.alive) return -1;
    var l = snakes.filter(function(s){ return s.alive; }).sort(function(a,b){ return b.sessionCoins - a.sessionCoins; });
    return l.indexOf(player) + 1;
  }
  function announce(msg){
    var el = document.createElement('div');
    el.id = 'snakeAnnounce';
    el.innerText = msg;
    document.body.appendChild(el);
    setTimeout(function(){ el.remove(); }, 3600);
  }
  function saveKing(top){
    var d = { name: top.name, coins: Math.floor(top.sessionCoins), ts: Date.now(), isPlayer: top.isPlayer };
    try{ localStorage.setItem(KEY_KING, JSON.stringify(d)); }catch(e){}
    renderKingBar();
  }
  function renderKingBar(){
    var d = null;
    try{ d = JSON.parse(localStorage.getItem(KEY_KING) || 'null'); }catch(e){}
    if(!d || !d.name){ kingBar.style.display = 'none'; return; }
    kingBar.style.display = 'block';
    kingBar.innerHTML = '<span class="crown">👑</span> ملك اللعبة: <b>' + esc(d.name) + '</b> • 🪙 ' + (d.coins||0).toLocaleString();
  }
  function updateKing(){
    var top = getLB()[0];
    if(!top) return;
    if(top.name !== currentKingName){
      currentKingName = top.name;
      announce('👑 ' + top.name + ' أصبح ملك اللعبة!');
      saveKing(top);
      if(player && top === player && player.alive){ kingSince = Date.now(); } else { kingSince = 0; }
    }
    if(player && top === player && player.alive && kingSince > 0){
      var el = Date.now() - kingSince;
      if(el >= 15*60*1000 && Date.now() - lastAwardAt > 15*60*1000){
        lastAwardAt = Date.now(); kingSince = Date.now();
        if(WIN.addXp) WIN.addXp(10);
        announce('👑 +10 XP ملك اللعبة!');
      }
    }
  }

  function resize(){
    var r = view.getBoundingClientRect();
    W = r.width || 360; H = r.height || 500;
    canvas.width = W * DPR; canvas.height = H * DPR;
    canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
    ctx.setTransform(DPR,0,0,DPR,0,0);
  }

  function render(){
    if(!ctx) return;
    if(player && player.alive){
      camera.x += (player.x - camera.x) * 0.1;
      camera.y += (player.y - camera.y) * 0.1;
    }
    var hw = W/(2*SCALE), hh = H/(2*SCALE);
    if(camera.x - hw < 0) camera.x = hw;
    if(camera.x + hw > WORLD_W) camera.x = WORLD_W - hw;
    if(camera.y - hh < 0) camera.y = hh;
    if(camera.y + hh > WORLD_H) camera.y = WORLD_H - hh;
    ctx.fillStyle = 'rgba(10,22,40,0.35)';
    ctx.fillRect(0,0,W,H);
    ctx.strokeStyle = 'rgba(56,189,248,0.08)'; ctx.lineWidth = 1;
    var gs = 100;
    var sx0 = Math.floor((camera.x - hw)/gs)*gs, sy0 = Math.floor((camera.y - hh)/gs)*gs;
    for(var gx=sx0; gx<camera.x+hw; gx+=gs){
      var px = (gx - camera.x)*SCALE + W/2;
      ctx.beginPath(); ctx.moveTo(px,0); ctx.lineTo(px,H); ctx.stroke();
    }
    for(var gy=sy0; gy<camera.y+hh; gy+=gs){
      var py = (gy - camera.y)*SCALE + H/2;
      ctx.beginPath(); ctx.moveTo(0,py); ctx.lineTo(W,py); ctx.stroke();
    }
    var wx = (0 - camera.x)*SCALE + W/2, wy = (0 - camera.y)*SCALE + H/2;
    var wx2 = (WORLD_W - camera.x)*SCALE + W/2, wy2 = (WORLD_H - camera.y)*SCALE + H/2;
    ctx.strokeStyle = 'rgba(239,68,68,0.6)'; ctx.lineWidth = 3;
    ctx.strokeRect(wx,wy,wx2-wx,wy2-wy);
    for(var i=0;i<foods.length;i++){
      var f = foods[i];
      var fx = (f.x - camera.x)*SCALE + W/2, fy = (f.y - camera.y)*SCALE + H/2;
      if(fx < -20 || fx > W+20 || fy < -20 || fy > H+20) continue;
      var fr = f.r * SCALE; if(fr < 3) fr = 3;
      if(f.special || f.val >= 20){
        var g = ctx.createRadialGradient(fx,fy,0,fx,fy,fr*2.5);
        g.addColorStop(0, f.color + 'cc'); g.addColorStop(1, f.color + '00');
        ctx.beginPath(); ctx.arc(fx,fy,fr*2.5,0,Math.PI*2); ctx.fillStyle = g; ctx.fill();
      }
      ctx.beginPath(); ctx.arc(fx,fy,fr,0,Math.PI*2);
      ctx.fillStyle = f.color; ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 1; ctx.stroke();
    }
    for(var i=0;i<snakes.length;i++){
      var s = snakes[i];
      if(!s.alive) continue;
      drawSnake(s);
    }
    drawJoy();
  }

  function drawSnake(s){
    var sx=(s.x-camera.x)*SCALE+W/2, sy=(s.y-camera.y)*SCALE+H/2;
    var r=s.radius*SCALE; if(r<3) r=3;
    for(var i=s.segments.length-1;i>=0;i--){
      var seg=s.segments[i]; var gx=(seg.x-camera.x)*SCALE+W/2, gy=(seg.y-camera.y)*SCALE+H/2;
      if(gx<-r*2||gx>W+r*2||gy<-r*2||gy>H+r*2) continue;
      var t=i/Math.max(1,s.segments.length); var rr=r*(1-t*0.30);
      ctx.beginPath(); ctx.arc(gx,gy,rr,0,Math.PI*2); ctx.fillStyle=s.color; ctx.fill();
      ctx.beginPath(); ctx.arc(gx-rr*0.3,gy-rr*0.3,rr*0.5,0,Math.PI*2); ctx.fillStyle='rgba(255,255,255,0.2)'; ctx.fill();
    }
    ctx.beginPath(); ctx.arc(sx,sy,r,0,Math.PI*2); ctx.fillStyle=s.color; ctx.fill();
    ctx.beginPath(); ctx.arc(sx-r*0.3,sy-r*0.3,r*0.5,0,Math.PI*2); ctx.fillStyle='rgba(255,255,255,0.25)'; ctx.fill();
    var er=r*0.35, ed=r*0.5;
    for(var e=-1;e<=1;e+=2){
      var ex=sx+Math.cos(s.angle+Math.PI/2*e)*ed; var ey=sy+Math.sin(s.angle+Math.PI/2*e)*ed;
      ctx.beginPath(); ctx.arc(ex,ey,er,0,Math.PI*2); ctx.fillStyle='#fff'; ctx.fill();
      ctx.beginPath(); ctx.arc(ex+Math.cos(s.angle)*er*0.6,ey+Math.sin(s.angle)*er*0.6,er*0.5,0,Math.PI*2); ctx.fillStyle='#000'; ctx.fill();
    }
    if(s.isPlayer||r>3){
      ctx.fillStyle=s.isPlayer?'#fef08a':'#ffffff';
      ctx.font='bold '+Math.max(10,Math.floor(r*1.2))+'px system-ui'; ctx.textAlign='center';
      ctx.strokeStyle='#000'; ctx.lineWidth=3;
      var ny=sy-r*2.2;
      ctx.strokeText(s.name,sx,ny); ctx.fillText(s.name,sx,ny);
    }
  }

  function updateHUD(){
    if(player && player.alive){
      document.getElementById('snakeCoins').innerText = '🪙 ' + Math.floor(player.sessionCoins).toLocaleString();
      document.getElementById('snakeKills').innerText = '💀 ' + kills;
    } else {
      document.getElementById('snakeCoins').innerText = '🪙 0';
      document.getElementById('snakeKills').innerText = '💀 ' + kills;
    }
    var board = document.getElementById('snakeBoard');
    var top = getLB(), mr = getMyRank(), html = '';
    for(var i=0;i<top.length;i++){
      var s = top[i], cr = i === 0 ? '<span class="crown">👑</span> ' : '';
      html += '<div class="row' + (s.isPlayer ? ' me' : '') + '"><span>' + (i+1) + '. ' + cr + esc(s.name.slice(0,12)) + '</span><span>' + Math.floor(s.sessionCoins) + '</span></div>';
    }
    if(mr > 10 && player) html += '<div class="row me" style="border-top:1px solid #facc1533;margin-top:3px;padding-top:3px"><span>' + mr + '. أنت</span><span>' + Math.floor(player.sessionCoins) + '</span></div>';
    board.innerHTML = html;
  }

  function findTouch(e){
    if(!e.touches) return e;
    for(var i=0;i<e.touches.length;i++) if(e.touches[i].identifier===joyTouchId) return e.touches[i];
    return null;
  }
  function onStart(e){
    if(!player||!player.alive) return;
    e.preventDefault();
    var t=e.touches?e.touches[0]:e;
    var rc=canvas.getBoundingClientRect();
    var tx=t.clientX-rc.left, ty=t.clientY-rc.top;
    if(joyActive) return;
    joyTouchId = e.touches ? t.identifier : null;
    beginJoy(tx,ty);
  }
  function onMove(e){
    if(!joyActive||!player||!player.alive) return;
    e.preventDefault();
    var t=findTouch(e); if(!t) return;
    var rc=canvas.getBoundingClientRect();
    setJoyFromTouch(t.clientX-rc.left, t.clientY-rc.top);
  }
  function onEnd(e){
    if(!joyActive) return;
    if(e && e.touches && e.touches.length>0){
      if(findTouch(e)) return;
    }
    joyActive=false; joyTouchId=null; joyDx=0; joyDy=0; joyKX=0; joyKY=0;
  }
  function updatePlayerAngle(){
    if(!player||!player.alive||!joyActive) return;
    if(joyDx===0 && joyDy===0) return;
    var tgt=Math.atan2(joyDy, joyDx);
    var d=tgt-player.angle;
    while(d>Math.PI) d-=Math.PI*2;
    while(d<-Math.PI) d+=Math.PI*2;
    var mt=player.turnRate;
    if(d>mt) d=mt;
    if(d<-mt) d=-mt;
    player.angle+=d;
  }

  function loop(ts){
    if(!running) return;
    rafId = requestAnimationFrame(loop);
    updatePlayerAngle();
    for(var i=0;i<snakes.length;i++){
      var s = snakes[i];
      if(!s.alive) continue;
      if(!s.isPlayer) updateAI(s);
      updateSnake(s);
    }
    checkCollisions();
    if(ts - lastSpawnTs > 1000){
      lastSpawnTs = ts;
      if(foods.length < 100) spawnFood(5);
      respawnBots();
    }
    updateKing();
    if(Math.floor(ts/100) !== lastFrameUpdate){
      lastFrameUpdate = Math.floor(ts/100);
      updateHUD();
    }
    render();
  }

  function addCoinsToBalance(amount){
    if(!amount || amount <= 0) return;
    var today = new Date().toISOString().slice(0,10);
    var key = 'cf_snake_daily_' + today;
    var used = 0;
    try{ used = Number(localStorage.getItem(key) || 0); }catch(e){}
    var room = Math.max(0, 2000 - used);
    var toAdd = Math.min(room, Math.floor(amount));
    if(toAdd > 0){
      if(WIN.score !== undefined) WIN.score += toAdd;
      try{ localStorage.setItem(key, used + toAdd); }catch(e){}
      if(WIN.save) WIN.save();
      if(WIN.updateUI) WIN.updateUI();
      announce('💰 +' + toAdd + ' عملة لرصيدك');
    }
  }

  function startGame(){
    var startEl = document.getElementById('snakeStart');
    if((WIN.score||0) < 100){ announce('تحتاج 100 عملة'); return; }
    if(WIN.score !== undefined) WIN.score -= 100;
    if(WIN.save) WIN.save();
    if(WIN.updateUI) WIN.updateUI();
    startEl.style.display = 'none';
    snakes = []; foods = []; kills = 0; kingSince = 0; currentKingName = '';
    player = makeSnake(WORLD_W/2, WORLD_H/2, 0, getPlayerColor(), (WIN.user && WIN.user.first_name) || 'أنت', true);
    snakes.push(player);
    for(var i=0;i<24;i++) spawnBot();
    spawnFood(150);
    running = true; joyActive=false; joyTouchId=null; joyDx=0; joyDy=0; joyKX=0; joyKY=0;
    lastFrame = performance.now();
    lastSpawnTs = lastFrame;
    rafId = requestAnimationFrame(loop);
    resize();
    renderKingBar();
    updateHUD();
  }

  function showRespawn(keptCoins, wasShielded){
    var startEl = document.getElementById('snakeStart');
    startEl.style.display = 'flex';
    var txt = wasShielded
      ? '<p style="color:#38bdf8">🛡️ درعك حما عملاتك!</p><p style="color:#facc15;font-size:16px;font-weight:900">متبقي: ' + (keptCoins||0).toLocaleString() + ' 🪙</p>'
      : '<p style="color:#f87171">سقط 70% من عملاتك في الحلبة</p>';
    startEl.innerHTML = '<h2>💀 مت!</h2>' + txt + '<p style="color:#94a3b8;font-size:11px">إعادة الدخول: 10 عملة</p>' +
      '<button class="btn" id="snakeRespawnBtn" ' + ((WIN.score||0) < 10 ? 'disabled' : '') + '>' + ((WIN.score||0) < 10 ? 'تحتاج 10 عملة' : '🔄 انطلق مرة ثانية (10 عملة)') + '</button>' +
      '<button class="btn" id="snakeExitBtn" style="background:#334155;color:#cbd5e1;margin-top:6px">🚪 الخروج</button>';
    document.getElementById('snakeRespawnBtn').onclick = function(){
      if((WIN.score||0) < 10) return;
      WIN.score -= 10;
      if(WIN.save) WIN.save();
      if(WIN.updateUI) WIN.updateUI();
      player = makeSnake(WORLD_W/2, WORLD_H/2, rand(0,Math.PI*2), getPlayerColor(), (WIN.user && WIN.user.first_name) || 'أنت', true);
      player.sessionCoins = keptCoins || 0;
      pendingKeptCoins = 0;
      snakes.push(player);
      while(snakes.filter(function(s){ return s.alive && !s.isPlayer; }).length < 24) spawnBot();
      startEl.style.display = 'none';
      lastFrame = performance.now();
      running = true;
      rafId = requestAnimationFrame(loop);
    };
    document.getElementById('snakeExitBtn').onclick = stopGame;
  }

  function stopGame(){
    running = false;
    if(rafId) cancelAnimationFrame(rafId);
    rafId = null;
    if(player && player.sessionCoins > 0) addCoinsToBalance(player.sessionCoins);
    if(pendingKeptCoins > 0){ addCoinsToBalance(pendingKeptCoins); pendingKeptCoins = 0; }
    player = null;
    showStartScreen();
  }

  function showStartScreen(){
    var startEl = document.getElementById('snakeStart');
    startEl.style.display = 'flex';
    var sAct = WIN.snakeState && WIN.snakeState.shieldUntil > Date.now();
    var sRem = sAct ? Math.ceil((WIN.snakeState.shieldUntil - Date.now())/60000) : 0;
    var html = '<h2>🐍 الحلبة</h2>' +
      '<p>24 ثعبان يتنافسون — كن الأطول والأقوى!</p>' +
      '<p style="color:#facc15;font-weight:900">👑 ملك اللعبة = الأكثر عملات!</p>' +
      '<p style="color:#94a3b8;font-size:11px">دخول: 100 عملة • إعادة: 10 عملة • عند الموت يسقط 70%</p>';
    if(sAct) html += '<p class="shield-info">🛡️ الدرع نشط — متبقي ' + Math.floor(sRem/60) + 'س ' + (sRem%60) + 'د</p>';
    var curSk='green'; try{curSk=(WIN.snakeState&&WIN.snakeState.skin)||'green';}catch(e){}
    html += '<div style="display:flex;flex-wrap:wrap;gap:5px;justify-content:center;max-width:280px;margin:8px 0">';
    for(var si=0;si<SKINS.length;si++){var sk=SKINS[si]; html += '<button data-skin="'+sk.id+'" style="width:36px;height:36px;border-radius:8px;border:2px solid '+(sk.id===curSk?'#facc15':'#334155')+';background:'+sk.color+';cursor:pointer;padding:0" title="'+sk.name+'"></button>';}
    html += '</div>';
    html += '<button class="btn" id="snakePlayBtn" ' + ((WIN.score||0) < 100 ? 'disabled' : '') + '>' + ((WIN.score||0) < 100 ? 'تحتاج 100 عملة' : '🚀 العب (100 عملة)') + '</button>';

    startEl.innerHTML = html;
    document.getElementById('snakePlayBtn').onclick = startGame;
    var sks=startEl.querySelectorAll('[data-skin]');
    for(var sj=0;sj<sks.length;sj++){(function(btn){btn.onclick=function(){var ns=btn.getAttribute('data-skin');if(WIN.snakeState)WIN.snakeState.skin=ns;else WIN.snakeState={skin:ns};if(WIN.save)WIN.save();showStartScreen();};})(sks[sj]);}
    var b3 = document.getElementById('s3');
    if(b3) b3.onclick = function(){
      if(confirm('شراء درع 3 ساعات بـ 15⭐ (تجريبي)?')){
        if(WIN.snakeState){ WIN.snakeState.shieldUntil = Date.now()+3*60*60*1000; WIN.snakeState.shieldType='3h'; if(WIN.save) WIN.save(); }
        showStartScreen();
      }
    };
    var b24 = document.getElementById('s24');
    if(b24) b24.onclick = function(){
      if(confirm('شراء درع 24 ساعة بـ 50⭐ (تجريبي)?')){
        if(WIN.snakeState){ WIN.snakeState.shieldUntil = Date.now()+24*60*60*1000; WIN.snakeState.shieldType='24h'; if(WIN.save) WIN.save(); }
        showStartScreen();
      }
    };
  }

  function initReady(){
    if(!canvas || !ctx) return;
    if(view.offsetWidth > 0) resize();
    try{ showStartScreen(); renderKingBar(); }catch(e){}
    canvas.addEventListener('touchstart', onStart, {passive:false});
    canvas.addEventListener('touchmove', onMove, {passive:false});
    canvas.addEventListener('touchend', onEnd, {passive:false});
    canvas.addEventListener('touchcancel', onEnd, {passive:false});
    canvas.addEventListener('mousedown', onStart);
    canvas.addEventListener('mousemove', onMove);
    canvas.addEventListener('mouseup', onEnd);
    canvas.addEventListener('mouseleave', onEnd);
    window.addEventListener('resize', function(){ if(view.classList.contains('active')) resize(); });
  }

  var origSwitch = WIN.switchView;
  if(typeof origSwitch === 'function'){
    WIN.switchView = function(n){
      try{ if(n !== 'snake' && running) stopGame(); }catch(e){ running=false; }
      try{ origSwitch(n); }catch(e){}
      if(n === 'snake'){
        resize();
        if(!running) showStartScreen();
        setTimeout(resize, 80);
      }
    };
  }

  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initReady);
  else setTimeout(initReady, 100);
  WIN.snakeGame = { start: startGame, stop: stopGame };
})();
