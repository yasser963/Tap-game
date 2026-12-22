(function(){
  var style=document.createElement('style');
  style.textContent = `
    #blockView{background:linear-gradient(180deg,#c98a45,#a36327);padding:6px;justify-content:flex-start;gap:6px;direction:ltr!important;touch-action:none;overscroll-behavior:contain}
    #blockView .bc-hud,#blockView .bc-combo-bar,#blockView .bc-actions{direction:rtl}
    .bc-hud{display:flex;justify-content:space-between;align-items:center;width:100%;max-width:360px;gap:6px}
    .bc-score-box{background:#14532d;border:2px solid #facc15;color:#fef08a;padding:5px 14px;border-radius:10px;font-weight:900;font-size:16px;min-width:70px}
    .bc-info{background:#00000044;color:#fff7ed;padding:4px 10px;border-radius:10px;font-size:11px;font-weight:bold;border:1px solid #fde68a55}
    .bc-combo-bar{width:100%;max-width:360px;display:flex;align-items:center;justify-content:space-between;background:#78350faa;border:1px solid #fde68a55;border-radius:10px;padding:4px 10px;font-size:12px;color:#fef3c7;font-weight:bold}
    .bc-combo-fill{flex:1;height:8px;background:#451a03;border-radius:99px;margin:0 8px;overflow:hidden}
    #bcComboProgress{height:100%;width:0%;background:linear-gradient(90deg,#facc15,#4ade80);transition:width .2s}
    .bc-grid-wrap{position:relative;width:100%;max-width:344px;direction:ltr!important;touch-action:none}
    .bc-grid{display:grid;grid-template-columns:repeat(8,1fr);gap:3px;width:100%;aspect-ratio:1/1;background:#5c3317;padding:5px;border-radius:12px;border:3px solid #d97706;box-shadow:0 6px 20px #00000066;direction:ltr!important}
    .bc-cell{background:#3e1f0b;border-radius:5px;display:flex;align-items:center;justify-content:center;box-shadow:inset 0 2px 4px #00000088}
    .bc-cell.has-block{box-shadow:inset 0 2px 3px #ffffff66,0 0 8px #00000033}
    .bc-cell.preview-ok{background:#14532d;box-shadow:inset 0 0 0 2px #4ade80}
    .bc-cell.preview-bad{background:#450a0a;box-shadow:inset 0 0 0 2px #ef4444}
    .bc-block{width:100%;height:100%;border-radius:5px;border:1px solid rgba(255,255,255,.6);box-shadow:inset 0 2px 2px rgba(255,255,255,.45),inset 0 -3px 4px rgba(0,0,0,.25);background-size:30px 30px,cover;background-position:center;background-repeat:repeat,no-repeat}
    .bc-tray{display:flex;justify-content:space-around;align-items:center;width:100%;max-width:360px;min-height:96px;background:#78350f99;border:2px solid #d97706;border-radius:14px;padding:6px;gap:6px;direction:ltr!important;touch-action:none}
    .bc-piece{display:grid;gap:2px;padding:6px;border-radius:10px;background:#00000033;border:2px solid transparent;direction:ltr!important;touch-action:none;align-content:center;justify-content:center}
    .bc-piece.dragging{opacity:.2;border-color:#fef08a}
    .bc-piece-cell{width:14px;height:14px;border-radius:3px;border:1px solid rgba(255,255,255,.7);pointer-events:none;box-shadow:inset 0 1px 1px rgba(255,255,255,.45),inset 0 -2px 3px rgba(0,0,0,.25);background-size:18px 18px,cover;background-position:center;background-repeat:repeat,no-repeat}
    .bc-actions{display:flex;gap:8px;width:100%;max-width:360px;justify-content:center}
    .bc-btn{flex:1;padding:7px;border-radius:10px;background:#451a03;color:#fde68a;font-weight:bold;font-size:12px;border:1px solid #d97706}
    .bc-gameover{position:absolute;inset:0;background:#000000cc;z-index:50;display:none;align-items:center;justify-content:center;padding:16px;border-radius:12px;direction:rtl}
    .bc-gameover.open{display:flex}
    .bc-gameover-box{background:#451a03;border:2px solid #facc15;border-radius:16px;padding:16px;text-align:center;max-width:260px}
    .bc-gameover-box h3{margin:0 0 8px;color:#facc15}
    .bc-gameover-box button{margin-top:10px;width:100%;padding:10px;border-radius:10px;border:none;background:linear-gradient(90deg,#16a34a,#22c55e);color:#fff;font-weight:900}
    .bc-drag-ghost{position:fixed;z-index:10000;pointer-events:none;display:grid;direction:ltr!important;filter:drop-shadow(0 10px 12px rgba(0,0,0,.65))}
    .bc-ghost-cell{border-radius:6px;border:2px solid rgba(255,255,255,.9);background-size:30px 30px,cover;background-position:center;background-repeat:repeat,no-repeat}
    #navBlock{font-size:8.5px!important;padding:7px 0!important}
  `;
  document.head.appendChild(style);

  var svg = "<svg xmlns='http://www.w3.org/2000/svg' width='40' height='40'>" +
    "<g fill='none' stroke='rgba(255,255,255,0.35)' stroke-width='1.4' stroke-linecap='round'>" +
      "<path d='M4 37 C5 28 3 23 7 15'/><path d='M11 38 C12 30 10 24 14 18'/>" +
      "<path d='M29 38 C28 28 31 23 26 15'/><path d='M36 37 C35 29 37 24 34 17'/>" +
      "<path d='M19 38 C20 31 18 26 21 20'/>" +
    "</g>" +
    "<g fill='rgb(255,255,255)'>" +
      "<circle cx='20' cy='10' r='2.7'/><circle cx='24.5' cy='13.5' r='2.7'/>" +
      "<circle cx='23' cy='19' r='2.7'/><circle cx='17' cy='19' r='2.7'/>" +
      "<circle cx='15.5' cy='13.5' r='2.7'/>" +
    "</g>" +
    "<circle cx='20' cy='15' r='3' fill='rgb(250,204,21)'/></svg>";
  var GRASS_URL = 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")';
  var PALETTE = [
    ['#a8e063','#56ab2f'],
    ['#d4fc79','#96e6a1'],
    ['#43e97b','#38b9d7'],
    ['#f6d365','#fda085'],
    ['#f093fb','#f5576c'],
    ['#c2e59c','#64b3f4']
  ];

  var tg = window.Telegram && window.Telegram.WebApp ? window.Telegram.WebApp : null;
  if (tg && tg.disableVerticalSwipes) { try { tg.disableVerticalSwipes(); } catch(e){} }

  var nav = document.querySelector('.nav');
  var nb = document.createElement('button'); nb.id='navBlock'; nb.innerText='🧩 كراش'; nav.appendChild(nb);
  var content = document.querySelector('.content');
  var view = document.createElement('div'); view.id='blockView'; view.className='view'; view.setAttribute('dir','ltr');
  view.innerHTML = '<div class="bc-hud"><div class="bc-score-box" id="bcScore">0</div><div class="bc-info" id="bcLevelInfo">المستوى 1 • +2 XP</div></div>' +
    '<div class="bc-combo-bar"><span>🔥 كومبو <b id="bcCombo">0</b></span><div class="bc-combo-fill"><div id="bcComboProgress"></div></div><span>أفضل: <b id="bcBest">0</b></span></div>' +
    '<div class="bc-grid-wrap"><div class="bc-grid" id="bcGrid" dir="ltr"></div><div class="bc-gameover" id="bcGameOver"><div class="bc-gameover-box"><h3>انتهت المساحة!</h3><p style="font-size:12px;color:#fde68a;margin:0">أعد اللوحة وحاول تفرغ الشاشة لرفع المستوى</p><button id="bcRetryBtn">إعادة المحاولة</button></div></div></div>' +
    '<div class="bc-tray" id="bcTray" dir="ltr"></div>' +
    '<div class="bc-actions"><button class="bc-btn" id="bcResetBtn">🔄 إعادة اللوحة</button><button class="bc-btn" id="bcClearBtn">🧹 تفريغ (تجربة)</button></div>';
  content.appendChild(view);

  if (typeof views !== 'undefined') views.block = view;
  if (typeof navBtns !== 'undefined') navBtns.block = nb;
  nb.onclick = function(){ if (typeof switchView === 'function') switchView('block'); else { document.querySelectorAll('.view').forEach(function(v){ v.classList.remove('active'); }); view.classList.add('active'); } };

  var KEY='cf_block_v101';
  var saved={}; try{ saved=JSON.parse((window.CFStore?CFStore.get(KEY):localStorage.getItem(KEY))||'{}'); }catch(e){}
  var level=Number(saved.level)||1, score=Number(saved.score)||0, best=Number(saved.best)||0;
  var skin=(typeof saved.skin==='number')?saved.skin:0;
  var grid=Array(64).fill(0), tray=[], combo=0, previewCells=[], dragState=null, lastTouchTs=0;

  var SHAPES = [
    [[0,0]],
    [[0,0],[0,1]], [[0,0],[1,0]],
    [[0,0],[0,1],[0,2]], [[0,0],[1,0],[2,0]],
    [[0,0],[0,1],[1,0],[1,1]],
    [[0,0],[1,0],[1,1]], [[0,1],[1,0],[1,1]]
  ];

  var gridEl=document.getElementById('bcGrid'), trayEl=document.getElementById('bcTray');
  var scoreEl=document.getElementById('bcScore'), lvEl=document.getElementById('bcLevelInfo');
  var comboEl=document.getElementById('bcCombo'), comboBar=document.getElementById('bcComboProgress');
  var bestEl=document.getElementById('bcBest'), goEl=document.getElementById('bcGameOver');

  function xpForLevel(lv){
    if(lv>=20) return 10;
    if(lv>=15) return 8;
    if(lv>=10) return 5;
    if(lv>=5) return 3;
    return 2;
  }
  function skinStyle(el, small){
    var c = PALETTE[skin % PALETTE.length];
    var sz = small ? '18px 18px' : '30px 30px';
    el.style.backgroundImage = GRASS_URL + ', linear-gradient(135deg,' + c[0] + ',' + c[1] + ')';
    el.style.backgroundSize = sz + ', cover';
    el.style.backgroundPosition = 'center';
    el.style.backgroundRepeat = 'repeat, no-repeat';
  }
  function saveB(){ try{ (window.CFStore?CFStore.set:function(k,v){localStorage.setItem(k,v);})(KEY, JSON.stringify({level:level,score:score,best:best,skin:skin,savedAt:Date.now()})); }catch(e){} }
  function rnd(){ return {cells:SHAPES[Math.floor(Math.random()*SHAPES.length)]}; }
  function refill(){ tray=[rnd(),rnd(),rnd()]; }
  function canFit(p,r0,c0){ for(var i=0;i<p.cells.length;i++){ var r=r0+p.cells[i][0], c=c0+p.cells[i][1]; if(r<0||r>=8||c<0||c>=8||grid[r*8+c]) return false; } return true; }
  function anyMove(){ for(var i=0;i<tray.length;i++){ var p=tray[i]; if(!p) continue; for(var r=0;r<8;r++) for(var c=0;c<8;c++) if(canFit(p,r,c)) return true; } return false; }
  function clearPreview(){ previewCells.forEach(function(idx){ var el=gridEl.children[idx]; if(el) el.classList.remove('preview-ok','preview-bad'); }); previewCells=[]; }
  function randomOtherSkin(cur){ var n=PALETTE.length; var r=Math.floor(Math.random()*(n-1)); if(r>=(cur%n)) r++; return r%n; }

  function render(){
    scoreEl.innerText=score; bestEl.innerText=best; comboEl.innerText=combo;
    comboBar.style.width=Math.min(100,combo*12)+'%';
    lvEl.innerText='المستوى '+level+' • +'+xpForLevel(level)+' XP';
    gridEl.innerHTML='';
    for(var i=0;i<64;i++){
      var cell=document.createElement('div');
      cell.className='bc-cell'+(grid[i]?' has-block':'');
      if(grid[i]){ var b=document.createElement('div'); b.className='bc-block'; skinStyle(b,false); cell.appendChild(b); }
      gridEl.appendChild(cell);
    }
    trayEl.innerHTML='';
    tray.forEach(function(p,idx){
      if(!p) return;
      var w=document.createElement('div'); w.className='bc-piece'; w.setAttribute('dir','ltr');
      var mr=0,mc=0; p.cells.forEach(function(rc){ if(rc[0]>mr)mr=rc[0]; if(rc[1]>mc)mc=rc[1]; });
      w.style.gridTemplateColumns='repeat('+(mc+1)+', 14px)';
      for(var r=0;r<=mr;r++) for(var c=0;c<=mc;c++){
        var has=p.cells.some(function(rc){return rc[0]===r&&rc[1]===c;});
        var d=document.createElement('div');
        if(has){ d.className='bc-piece-cell'; skinStyle(d,true); }
        w.appendChild(d);
      }
      bindDragEvents(w,idx,p);
      trayEl.appendChild(w);
    });
    if(score>best) best=score;
  }

  function clearLines(){
    var set={};
    for(var r=0;r<8;r++){ var full=true; for(var c=0;c<8;c++) if(!grid[r*8+c]){ full=false; break; } if(full) for(var c2=0;c2<8;c2++) set[r*8+c2]=1; }
    for(var c3=0;c3<8;c3++){ var fc=true; for(var r2=0;r2<8;r2++) if(!grid[r2*8+c3]){ fc=false; break; } if(fc) for(var r3=0;r3<8;r3++) set[r3*8+c3]=1; }
    var ks=Object.keys(set);
    if(ks.length){ ks.forEach(function(k){ grid[Number(k)]=0; }); combo++; score += ks.length*20*combo; return true; }
    return false;
  }

  function placePiece(idx,row,col){
    var p=tray[idx]; if(!p||!canFit(p,row,col)) return false;
    p.cells.forEach(function(rc){ grid[(row+rc[0])*8+(col+rc[1])]=1; });
    score += p.cells.length*10; tray[idx]=null;
    if(typeof playSound==='function') playSound('place');
    var cleared=clearLines(), empty=grid.every(function(v){return v===0;});
    if(cleared && typeof playSound==='function') playSound('crush');
    if(cleared && empty){
      var reward = xpForLevel(level);
      level++;
      skin = randomOtherSkin(skin);
      score += 500; combo++;
      if(typeof addXp==='function') addXp(reward);
      if(typeof playSound==='function') playSound('levelup');
      if(typeof showFloating==='function') showFloating(window.innerWidth/2, window.innerHeight/2, 'مستوى '+level+' • +'+reward+' XP', '#fef08a');
      else if(typeof showToast==='function') showToast('مستوى '+level+'! +'+reward+' XP');
      refill();
    } else {
      if(tray.every(function(x){return x===null;})) refill();
      if(!anyMove()) goEl.classList.add('open');
    }
    if(score>best) best=score;
    saveB(); render(); return true;
  }

  function getMetrics(){
    var c0=gridEl.children[0].getBoundingClientRect(), c1=gridEl.children[1].getBoundingClientRect(), c8=gridEl.children[8].getBoundingClientRect();
    return {ox:c0.left,oy:c0.top,sx:Math.abs(c1.left-c0.left)||c0.width,sy:Math.abs(c8.top-c0.top)||c0.height,cw:c0.width,ch:c0.height,rect:gridEl.getBoundingClientRect()};
  }
  function createGhost(p,mr,mc,m){
    var g=document.createElement('div'); g.className='bc-drag-ghost'; g.setAttribute('dir','ltr');
    g.style.gridTemplateColumns='repeat('+(mc+1)+', '+m.sx+'px)'; g.style.gridAutoRows=m.sy+'px';
    for(var r=0;r<=mr;r++) for(var c=0;c<=mc;c++){
      var d=document.createElement('div');
      if(p.cells.some(function(rc){return rc[0]===r&&rc[1]===c;})){ d.className='bc-ghost-cell'; skinStyle(d,false); }
      g.appendChild(d);
    }
    return g;
  }
  function calc(cx,cy,p,mr,mc,m){
    var LIFT=55, px=cx, py=cy-LIFT;
    var left=px-((mc+1)*m.sx)/2, top=py-((mr+1)*m.sy)/2;
    var col=Math.round((left-m.ox)/m.sx), row=Math.round((top-m.oy)/m.sy);
    var gr=m.rect, near=cx>=gr.left-45&&cx<=gr.right+45&&cy>=gr.top-70&&cy<=gr.bottom+90;
    return {row:row,col:col,left:left,top:top,near:near};
  }
  function startDrag(idx,cx,cy){
    var p=tray[idx]; if(!p||dragState) return;
    var m=getMetrics(), mr=0,mc=0; p.cells.forEach(function(rc){ if(rc[0]>mr)mr=rc[0]; if(rc[1]>mc)mc=rc[1]; });
    var g=createGhost(p,mr,mc,m); document.body.appendChild(g);
    var pos=calc(cx,cy,p,mr,mc,m); g.style.left=pos.left+'px'; g.style.top=pos.top+'px';
    var els=trayEl.querySelectorAll('.bc-piece'); if(els[idx]) els[idx].classList.add('dragging');
    dragState={idx:idx,p:p,g:g,mr:mr,mc:mc,m:m,row:pos.row,col:pos.col,near:pos.near};
    showPreview(p,pos.row,pos.col,pos.near);
    if(tg&&tg.HapticFeedback){ try{ tg.HapticFeedback.impactOccurred('light'); }catch(e){} }
  }
  function showPreview(p,row,col,near){
    clearPreview(); if(!near) return;
    var inB=[], valid=true;
    p.cells.forEach(function(rc){ var r=row+rc[0], c=col+rc[1]; if(r>=0&&r<8&&c>=0&&c<8) inB.push(r*8+c); else valid=false; });
    var fits=valid&&canFit(p,row,col);
    inB.forEach(function(idx){ var el=gridEl.children[idx]; if(!el) return; if(fits&&!el.classList.contains('has-block')){ el.classList.add('preview-ok'); previewCells.push(idx); } else if(!fits){ el.classList.add('preview-bad'); previewCells.push(idx); } });
  }
  function moveDrag(cx,cy){
    if(!dragState) return; var d=dragState, pos=calc(cx,cy,d.p,d.mr,d.mc,d.m);
    d.g.style.left=pos.left+'px'; d.g.style.top=pos.top+'px';
    d.row=pos.row; d.col=pos.col; d.near=pos.near;
    showPreview(d.p,pos.row,pos.col,pos.near);
  }
  function endDrag(){
    if(!dragState) return; var d=dragState;
    if(d.g&&d.g.parentNode) d.g.parentNode.removeChild(d.g);
    clearPreview(); dragState=null;
    if(d.near){ var ok=canFit(d.p,d.row,d.col), rr=d.row, cc=d.col;
      if(!ok){ for(var dr=-1;dr<=1&&!ok;dr++) for(var dc=-1;dc<=1&&!ok;dc++){ if(canFit(d.p,d.row+dr,d.col+dc)){ ok=true; rr=d.row+dr; cc=d.col+dc; } } }
      if(ok){ placePiece(d.idx,rr,cc); return; }
    }
    render();
  }
  function bindDragEvents(el,idx,p){
    var tid=null;
    function onMove(e){ if(!dragState) return; e.preventDefault(); for(var i=0;i<e.touches.length;i++) if(e.touches[i].identifier===tid){ moveDrag(e.touches[i].clientX,e.touches[i].clientY); break; } }
    function onEnd(e){ e.preventDefault(); document.removeEventListener('touchmove',onMove,{passive:false}); document.removeEventListener('touchend',onEnd,{passive:false}); document.removeEventListener('touchcancel',onEnd,{passive:false}); tid=null; endDrag(); }
    el.addEventListener('touchstart',function(e){
      if(e.touches.length>1||dragState) return; e.preventDefault(); e.stopPropagation();
      lastTouchTs=Date.now(); var t=e.touches[0]; tid=t.identifier; startDrag(idx,t.clientX,t.clientY);
      document.addEventListener('touchmove',onMove,{passive:false}); document.addEventListener('touchend',onEnd,{passive:false}); document.addEventListener('touchcancel',onEnd,{passive:false});
    },{passive:false});
    el.addEventListener('mousedown',function(e){
      if(dragState||Date.now()-lastTouchTs<700) return; e.preventDefault(); startDrag(idx,e.clientX,e.clientY);
      function mm(ev){ ev.preventDefault(); moveDrag(ev.clientX,ev.clientY); }
      function mu(){ window.removeEventListener('mousemove',mm); window.removeEventListener('mouseup',mu); endDrag(); }
      window.addEventListener('mousemove',mm); window.addEventListener('mouseup',mu);
    });
  }

  document.getElementById('bcResetBtn').onclick=function(){ grid=Array(64).fill(0); combo=0; refill(); goEl.classList.remove('open'); saveB(); render(); };
  document.getElementById('bcClearBtn').onclick=function(){
    var reward=xpForLevel(level); level++; skin=randomOtherSkin(skin);
    if(typeof addXp==='function') addXp(reward);
    if(typeof showToast==='function') showToast('تفريغ تجريبي: +'+reward+' XP');
    grid=Array(64).fill(0); combo=0; refill(); saveB(); render();
  };
  document.getElementById('bcRetryBtn').onclick=function(){ grid=Array(64).fill(0); combo=0; refill(); goEl.classList.remove('open'); saveB(); render(); };

  if(window.CFStore && CFStore.init){
    CFStore.init([KEY], function(){
      try{ var s2=JSON.parse(CFStore.get(KEY)||'{}');
        if(s2&&s2.level!==undefined){ level=Number(s2.level)||1; score=Number(s2.score)||0; best=Number(s2.best)||0; skin=(typeof s2.skin==='number')?s2.skin:0; render(); }
      }catch(e){}
    });
  }

  refill(); render();
})();
