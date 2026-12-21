(function(){
if(!window.CFStore){window.CFStore={get:function(k){return localStorage.getItem(k);},set:function(k,v){localStorage.setItem(k,v);},remove:function(k){localStorage.removeItem(k);},init:function(ks,cb){cb&&cb();},isCloud:function(){return false;}};}

 var st=document.createElement('style');
 st.textContent='#blockView{background:linear-gradient(180deg,#c98a45,#a36327);padding:6px;justify-content:flex-start;gap:6px;direction:ltr!important;touch-action:none} .bc-hud,#blockView .bc-combo-bar,#blockView .bc-actions{direction:rtl} .bc-hud{display:flex;justify-content:space-between;width:100%;max-width:360px;gap:6px} .bc-score-box{background:#14532d;border:2px solid #facc15;color:#fef08a;padding:5px 14px;border-radius:10px;font-weight:900;font-size:16px;min-width:70px} .bc-info{background:#00000044;color:#fff;padding:4px 10px;border-radius:10px;font-size:11px;font-weight:bold} .bc-combo-bar{width:100%;max-width:360px;display:flex;justify-content:space-between;background:#78350faa;border:1px solid #fde68a55;border-radius:10px;padding:4px 10px;font-size:12px;color:#fef3c7;font-weight:bold} .bc-grid-wrap{position:relative;width:100%;max-width:344px;direction:ltr!important} .bc-grid{display:grid;grid-template-columns:repeat(8,1fr);gap:3px;width:100%;aspect-ratio:1/1;background:#5c3317;padding:5px;border-radius:12px;border:3px solid #d97706;direction:ltr!important} .bc-cell{background:#3e1f0b;border-radius:5px;display:flex;align-items:center;justify-content:center} .bc-cell.preview-ok{background:#14532d;box-shadow:inset 0 0 0 2px #4ade80} .bc-block{width:100%;height:100%;border-radius:5px;border:1px solid #ffffff99} .bc-c0{background:linear-gradient(135deg,#a5f3fc,#60a5fa,#c084fc)!important} .bc-c1{background:linear-gradient(135deg,#fef08a,#f59e0b,#b45309)!important} .bc-c2{background:linear-gradient(135deg,#bbf7d0,#22c55e,#15803d)!important} .bc-c3{background:linear-gradient(135deg,#fecdd3,#f43f5e,#9f1239)!important} .bc-c4{background:linear-gradient(135deg,#e9d5ff,#a855f7,#581c87)!important} .bc-c5{background:linear-gradient(135deg,#fed7aa,#fb923c,#c2410c)!important} .bc-tray{display:flex;justify-content:space-around;align-items:center;width:100%;max-width:360px;min-height:96px;background:#78350f99;border:2px solid #d97706;border-radius:14px;padding:6px;gap:6px;direction:ltr!important;touch-action:none} .bc-piece{display:grid;gap:2px;padding:6px;border-radius:10px;background:#00000033;direction:ltr!important;touch-action:none;align-content:center;justify-content:center} .bc-piece.dragging{opacity:0.2} .bc-piece-cell{width:14px;height:14px;border-radius:3px;border:1px solid #ffffff99;pointer-events:none} .bc-actions{display:flex;gap:8px;width:100%;max-width:360px;justify-content:center} .bc-btn{flex:1;padding:7px;border-radius:10px;background:#451a03;color:#fde68a;font-weight:bold;font-size:12px;border:1px solid #d97706} .bc-gameover{position:absolute;inset:0;background:#000000cc;z-index:50;display:none;align-items:center;justify-content:center;padding:16px;border-radius:12px;direction:rtl} .bc-gameover.open{display:flex} .bc-gameover-box{background:#451a03;border:2px solid #facc15;border-radius:16px;padding:16px;text-align:center} .bc-gameover-box button{margin-top:10px;width:100%;padding:10px;border-radius:10px;border:none;background:linear-gradient(90deg,#16a34a,#22c55e);color:#fff;font-weight:900} .bc-drag-ghost{position:fixed;z-index:10000;pointer-events:none;display:grid;direction:ltr!important;filter:drop-shadow(0 10px 12px rgba(0,0,0,.65))} .bc-ghost-cell{border-radius:6px;border:2px solid #fff} .nav button{font-size:8.5px!important;padding:7px 0!important}';
 document.head.appendChild(st);
 var nav=document.querySelector('.nav');
 var nb=document.createElement('button'); nb.id='navBlock'; nb.innerText='🧩 كراش'; nav.appendChild(nb);
 var content=document.querySelector('.content');
 var view=document.createElement('div'); view.id='blockView'; view.className='view'; view.setAttribute('dir','ltr');
 view.innerHTML='<div class="bc-hud"><div class="bc-score-box" id="bcScore">0</div><div class="bc-info" id="bcLevelInfo">المستوى 1 • +2 XP</div></div>'+
 '<div class="bc-combo-bar"><span>🔥 كومبو <b id="bcCombo">0</b></span><span>أفضل: <b id="bcBest">0</b></span></div>'+
 '<div class="bc-grid-wrap"><div class="bc-grid" id="bcGrid" dir="ltr"></div><div class="bc-gameover" id="bcGameOver"><div class="bc-gameover-box"><h3>انتهت المساحة</h3><button id="bcRetryBtn">إعادة المحاولة</button></div></div></div>'+
 '<div class="bc-tray" id="bcTray" dir="ltr"></div>'+
 '<div class="bc-actions"><button class="bc-btn" id="bcResetBtn">🔄 إعادة اللوحة</button><button class="bc-btn" id="bcClearBtn">🧹 تفريغ (تجربة)</button></div>';
 content.appendChild(view);
 views.block=view; navBtns.block=nb;
 nb.onclick=function(){ switchView('block'); };
 var KEY='cf_block_clean';
 var sv={}; try{ sv=JSON.parse(CFStore.get(KEY)||'{}'); }catch(e){}
 var level=Number(sv.level)||1, score=Number(sv.score)||0, best=Number(sv.best)||0;
 var grid=Array(64).fill(0), tray=[], combo=0, preview=[], drag=null;
 var SHAPES=[[[0,0]],[[0,0],[0,1]],[[0,0],[1,0]],[[0,0],[0,1],[0,2]],[[0,0],[1,0],[2,0]],[[0,0],[0,1],[1,0],[1,1]]];
 var gridEl=document.getElementById('bcGrid'), trayEl=document.getElementById('bcTray');
 var scoreEl=document.getElementById('bcScore'), lvEl=document.getElementById('bcLevelInfo');
 var comboEl=document.getElementById('bcCombo'), bestEl=document.getElementById('bcBest'), goEl=document.getElementById('bcGameOver');
 function saveB(){ try{ CFStore.set(KEY,JSON.stringify({level:level,score:score,best:best,savedAt:Date.now()})); }catch(e){} }
 function rnd(){ return {cells:SHAPES[Math.floor(Math.random()*SHAPES.length)], color:Math.floor(Math.random()*6)}; }
 function refill(){ tray=[rnd(),rnd(),rnd()]; }
 function canFit(p,r0,c0){ for(var i=0;i<p.cells.length;i++){ var r=r0+p.cells[i][0], c=c0+p.cells[i][1]; if(r<0||r>=8||c<0||c>=8||grid[r*8+c]) return false; } return true; }
 function anyMove(){ for(var i=0;i<tray.length;i++){ var p=tray[i]; if(!p) continue; for(var r=0;r<8;r++) for(var c=0;c<8;c++) if(canFit(p,r,c)) return true; } return false; }
 function clearPrev(){ preview.forEach(function(i){ var el=gridEl.children[i]; if(el) el.classList.remove('preview-ok'); }); preview=[]; }
 function render(){
  gridEl.innerHTML=''; trayEl.innerHTML='';
  scoreEl.innerText=score; bestEl.innerText=best; comboEl.innerText=combo; lvEl.innerText='المستوى '+level+' • +2 XP';
  for(var i=0;i<64;i++){
   var cell=document.createElement('div'); cell.className='bc-cell';
   if(grid[i]){ var b=document.createElement('div'); b.className='bc-block bc-c'+((grid[i]-1)%6); cell.appendChild(b); }
   gridEl.appendChild(cell);
  }
  tray.forEach(function(p,idx){
   if(!p) return;
   var w=document.createElement('div'); w.className='bc-piece'; w.setAttribute('dir','ltr');
   var mr=0,mc=0; p.cells.forEach(function(rc){ if(rc[0]>mr)mr=rc[0]; if(rc[1]>mc)mc=rc[1]; });
   w.style.gridTemplateColumns='repeat('+(mc+1)+', 14px)';
   for(var r=0;r<=mr;r++) for(var c=0;c<=mc;c++){
    var has=p.cells.some(function(rc){ return rc[0]===r&&rc[1]===c; });
    var d=document.createElement('div'); if(has) d.className='bc-piece-cell bc-c'+p.color; w.appendChild(d);
   }
   bindDrag(w,idx,p); trayEl.appendChild(w);
  });
  if(score>best) best=score;
 }
 function clearLines(){
  var set={};
  for(var r=0;r<8;r++){ var full=true; for(var c=0;c<8;c++) if(!grid[r*8+c]){ full=false; break; } if(full) for(var c2=0;c2<8;c2++) set[r*8+c2]=1; }
  for(var c3=0;c3<8;c3++){ var fc=true; for(var r2=0;r2<8;r2++) if(!grid[r2*8+c3]){ fc=false; break; } if(fc) for(var r3=0;r3<8;r3++) set[r3*8+c3]=1; }
  var ks=Object.keys(set); if(ks.length){ ks.forEach(function(k){ grid[Number(k)]=0; }); combo++; score+=ks.length*20*combo; return true; }
  return false;
 }
 function place(idx,row,col){
  var p=tray[idx]; if(!p||!canFit(p,row,col)) return false;
  p.cells.forEach(function(rc){ grid[(row+rc[0])*8+(col+rc[1])]=p.color+1; }); if(typeof playSound==='function') playSound('place');
  score+=p.cells.length*10; tray[idx]=null;
  var cleared=clearLines(), empty=grid.every(function(v){ return v===0; }); if(cleared && typeof playSound==='function') playSound('crush');
  if(cleared&&empty){ level++; score+=500; combo++; if(typeof playSound==='function') playSound('levelup'); if(typeof addXp==='function') addXp(2); if(typeof showFloating==='function') showFloating(window.innerWidth/2,window.innerHeight/2,'مستوى '+level+' +2 XP','#fef08a'); refill(); }
  else { if(tray.every(function(x){ return x===null; })) refill(); if(!anyMove()) goEl.classList.add('open'); }
  saveB(); render(); return true;
 }
 function metrics(){
  var c0=gridEl.children[0].getBoundingClientRect(), c1=gridEl.children[1].getBoundingClientRect(), c8=gridEl.children[8].getBoundingClientRect();
  return {ox:c0.left, oy:c0.top, sx:Math.abs(c1.left-c0.left)||c0.width, sy:Math.abs(c8.top-c0.top)||c0.height, cw:c0.width, ch:c0.height, rect:gridEl.getBoundingClientRect()};
 }
 function ghost(p,mr,mc,m){
  var g=document.createElement('div'); g.className='bc-drag-ghost'; g.setAttribute('dir','ltr');
  g.style.gridTemplateColumns='repeat('+(mc+1)+', '+m.sx+'px)'; g.style.gridAutoRows=m.sy+'px';
  for(var r=0;r<=mr;r++) for(var c=0;c<=mc;c++){
   var d=document.createElement('div'); if(p.cells.some(function(rc){ return rc[0]===r&&rc[1]===c; })) d.className='bc-ghost-cell bc-c'+p.color; g.appendChild(d);
  }
  return g;
 }
 function calc(cx,cy,p,mr,mc,m){
  var LIFT=40, px=cx, py=cy-LIFT;
  var left=px-((mc+1)*m.sx)/2, top=py-((mr+1)*m.sy)/2;
  var col=Math.round((left-m.ox)/m.sx), row=Math.round((top-m.oy)/m.sy);
  var g=m.rect, near=cx>=g.left-40&&cx<=g.right+40&&cy>=g.top-70&&cy<=g.bottom+90;
  return {row:row,col:col,left:left,top:top,near:near};
 }
 function start(idx,cx,cy){
  var p=tray[idx]; if(!p||drag) return;
  var m=metrics(), mr=0,mc=0; p.cells.forEach(function(rc){ if(rc[0]>mr)mr=rc[0]; if(rc[1]>mc)mc=rc[1]; });
  var g=ghost(p,mr,mc,m); document.body.appendChild(g);
  var pos=calc(cx,cy,p,mr,mc,m); g.style.left=pos.left+'px'; g.style.top=pos.top+'px';
  var els=trayEl.querySelectorAll('.bc-piece'); if(els[idx]) els[idx].classList.add('dragging');
  drag={idx:idx,p:p,g:g,mr:mr,mc:mc,m:m,row:pos.row,col:pos.col,near:pos.near};
 }
 function move(cx,cy){
  if(!drag) return; var pos=calc(cx,cy,drag.p,drag.mr,drag.mc,drag.m);
  drag.g.style.left=pos.left+'px'; drag.g.style.top=pos.top+'px'; drag.row=pos.row; drag.col=pos.col; drag.near=pos.near;
  clearPrev();
  if(pos.near && canFit(drag.p,pos.row,pos.col)){
   drag.p.cells.forEach(function(rc){ var idx=(pos.row+rc[0])*8+(pos.col+rc[1]); var el=gridEl.children[idx]; if(el){ el.classList.add('preview-ok'); preview.push(idx); } });
  }
 }
 function end(){
  if(!drag) return; var d=drag; if(d.g&&d.g.parentNode) d.g.parentNode.removeChild(d.g); clearPrev(); drag=null;
  if(!d.near){ render(); return; }
  var ok=canFit(d.p,d.row,d.col), rr=d.row, cc=d.col;
  if(!ok){
   for(var dr=-1;dr<=1&&!ok;dr++) for(var dc=-1;dc<=1&&!ok;dc++){ if(canFit(d.p,d.row+dr,d.col+dc)){ ok=true; rr=d.row+dr; cc=d.col+dc; } }
  }
  if(ok) place(d.idx,rr,cc); else render();
 }
 function bindDrag(el,idx,p){
  el.addEventListener('touchstart',function(e){
   if(e.touches.length>1||drag) return; e.preventDefault();
   var t=e.touches[0]; start(idx,t.clientX,t.clientY);
   function mv(ev){ ev.preventDefault(); if(drag) move(ev.touches[0].clientX,ev.touches[0].clientY); }
   function en(ev){ ev.preventDefault(); document.removeEventListener('touchmove',mv); document.removeEventListener('touchend',en); document.removeEventListener('touchcancel',en); end(); }
   document.addEventListener('touchmove',mv,{passive:false}); document.addEventListener('touchend',en,{passive:false}); document.addEventListener('touchcancel',en,{passive:false});
  },{passive:false});
  el.addEventListener('mousedown',function(e){
   e.preventDefault(); start(idx,e.clientX,e.clientY);
   function mv(ev){ ev.preventDefault(); move(ev.clientX,ev.clientY); }
   function en(){ window.removeEventListener('mousemove',mv); window.removeEventListener('mouseup',en); end(); }
   window.addEventListener('mousemove',mv); window.addEventListener('mouseup',en);
  });
 }
 document.getElementById('bcResetBtn').onclick=function(){ grid=Array(64).fill(0); combo=0; refill(); goEl.classList.remove('open'); saveB(); render(); };
 document.getElementById('bcClearBtn').onclick=function(){ grid=Array(64).fill(0); level++; if(typeof addXp==='function') addXp(2); refill(); saveB(); render(); };
 document.getElementById('bcRetryBtn').onclick=function(){ grid=Array(64).fill(0); combo=0; refill(); goEl.classList.remove('open'); saveB(); render(); };
 refill(); render();

// ===== CloudStorage sync =====
if (window.CFStore && CFStore.init) {
  CFStore.init([KEY], function () {
    try {
      var sv2 = JSON.parse(CFStore.get(KEY) || '{}');
      if (sv2 && sv2.level !== undefined) {
        level = Number(sv2.level) || 1;
        score = Number(sv2.score) || 0;
        best = Number(sv2.best) || 0;
        render();
      }
    } catch (e) {}
  });
}

})();
