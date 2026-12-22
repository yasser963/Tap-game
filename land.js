(function(){
  if(typeof REGIONS!=='undefined'){var L=[3,7,12,18,25];REGIONS.forEach(function(r,i){r.minLevel=L[i]||99;});}
  function tod(){var h=new Date().getHours();if(h>=6&&h<12)return'morning';if(h>=12&&h<18)return'day';if(h>=18&&h<22)return'evening';return'night';}
  function theme(){var t=tod();if(t==='morning')return{bg:'linear-gradient(180deg,#1e3a8a 0%,#f59e0b 100%)',name:'🌅 صباح'};if(t==='day')return{bg:'linear-gradient(180deg,#0c4a6e 0%,#38bdf8 100%)',name:'☀️ نهار'};if(t==='evening')return{bg:'linear-gradient(180deg,#7c2d12 0%,#f97316 100%)',name:'🌆 غروب'};return{bg:'linear-gradient(180deg,#0c0a2e 0%,#1e1b4b 100%)',name:'🌙 ليل'};}
  function creatures(rid){var m={oasis:['🦋','🐪','🦎'],forest:['🦋','🐿️','🦉'],coast:['🦋','🐚','🦀'],mountain:['🦅','🐐','🦊'],island:['🦜','🐢','🦀']};return m[rid]||['🦋'];}
  function cin(t,c){var o=document.createElement('div');o.className='land-cinematic';o.innerHTML='<div class="land-cinematic-text" style="color:'+(c||'#facc15')+'">'+t+'</div>';document.body.appendChild(o);setTimeout(function(){o.remove();},2000);}
  function burst(n,em){em=em||['✨','⭐','💫','🌟'];for(var i=0;i<n;i++){(function(x){setTimeout(function(){var p=document.createElement('div');p.className='land-particle';p.innerText=em[Math.floor(Math.random()*em.length)];p.style.left=(window.innerWidth/2-12)+'px';p.style.top=(window.innerHeight/2-12)+'px';p.style.setProperty('--dx',(Math.random()*400-200)+'px');p.style.setProperty('--dy',(Math.random()*-400-50)+'px');document.body.appendChild(p);setTimeout(function(){p.remove();},1500);},x*30);})(i);}}
  var lastModal=0;
  function showAway(){
    if(!window.myLand)return;
    var v=document.getElementById('landView');if(!v||!v.classList.contains('active'))return;
    if(document.querySelector('.land-away-modal'))return;
    if(typeof getLandLevel!=='function')return;
    var lv=getLandLevel();if(!lv)return;
    var now=Date.now();
    if(now-lastModal<15*60*1000)return;
    var el=now-(window.myLand.lastCollect||now);
    var min=Math.floor(el/60000);
    if(min<15)return;
    var co=Math.floor(min*lv.income);
    if(co<10)return;
    lastModal=now;
    var r=typeof getLandRegion==='function'?getLandRegion():null;
    var h=Math.floor(min/60),d=Math.floor(h/24);
    var ts=d>0?d+' يوم':(h>0?h+' ساعة':min+' دقيقة');
    var m=document.createElement('div');m.className='land-away-modal';
    m.innerHTML='<div class="land-away-box"><h2>🌙 أرضك اشتاقت لك!</h2><p style="font-size:42px;line-height:1;margin:12px 0">'+(r?r.icon:'')+lv.icon+'</p><p>غيبتك: <b>'+ts+'</b></p><p>ربحت لك:</p><p style="color:#facc15;font-size:24px;font-weight:900;margin:8px 0">+'+co.toLocaleString()+' 🪙</p><button id="landAwayOk">جمع الأرباح 🎉</button></div>';
    document.body.appendChild(m);
    m.querySelector('#landAwayOk').onclick=function(){if(typeof score!=='undefined')score+=co;if(window.myLand)window.myLand.lastCollect=now;if(typeof playSound==='function')playSound('money');burst(20,['🪙','💰','✨']);if(typeof save==='function')save();if(typeof updateUI==='function')updateUI();m.remove();};
  }
  window.renderLand=function(){
    var lc=document.getElementById('landContent'),v=document.getElementById('landView');if(!lc)return;
    var th=theme();if(v){v.style.background=th.bg;v.style.position='relative';v.style.minHeight='500px';}
    lc.innerHTML='';lc.style.position='relative';lc.style.zIndex='2';
    var ul=(typeof levelInfo==='function'&&typeof totalXp!=='undefined')?levelInfo(totalXp).lv:1;
    if(!window.myLand){
      var tl=document.createElement('div');tl.className='section-title';tl.style.textAlign='center';tl.textContent=th.name+' • اختر منطقتك';lc.appendChild(tl);
      var n=document.createElement('div');n.className='card';n.style.background='linear-gradient(90deg,#78350f,#d97706)';n.style.textAlign='center';n.innerHTML='<div style="width:100%"><h3>🏡 أول أرض لك</h3><p style="color:#fef3c7;font-size:11px">🪙 السعر بعملات اللعبة مؤقتاً</p></div>';lc.appendChild(n);
      REGIONS.forEach(function(r){
        var lok=ul>=(r.minLevel||1);var can=lok&&typeof score!=='undefined'&&score>=r.price;
        var card=document.createElement('div');card.className='card';card.style.flexDirection='column';card.style.gap='6px';card.style.textAlign='center';
        if(!lok){card.style.opacity='0.5';card.style.filter='grayscale(0.8)';}
        var pl=lok?'<p style="color:#facc15;font-size:13px">'+r.price.toLocaleString()+' 🪙</p>':'<p style="color:#f87171;font-size:13px">🔒 يُفتح عند المستوى '+r.minLevel+'</p>';
        var bt=!lok?'🔒 مقفل':(can?'شراء':'تحتاج '+(r.price-score).toLocaleString()+' أكثر');
        card.innerHTML='<div style="font-size:42px;line-height:1">'+r.icon+'</div><h3 style="color:#facc15;margin:4px 0;font-size:16px">'+r.name+'</h3><p style="font-size:11px">'+r.desc+'</p><p style="color:#4ade80;font-weight:bold;font-size:12px">'+r.buffText+'</p>'+pl+'<button class="star" style="width:100%;padding:10px;margin-top:4px" '+(can?'':'disabled')+'>'+bt+'</button>';
        card.querySelector('button').onclick=function(){if(!can)return;function buy(){score-=r.price;window.myLand={regionId:r.id,level:1,lastCollect:Date.now(),boughtAt:Date.now()};if(typeof playSound==='function')playSound('money');burst(30,[r.icon,'🎉','✨']);cin('🎉 '+r.name+' أصبحت لك!','#facc15');if(typeof save==='function')save();if(typeof updateUI==='function')updateUI();}if(window.tg&&window.tg.showConfirm)window.tg.showConfirm('شراء '+r.name+' بـ '+r.price.toLocaleString()+' عملة؟',function(ok){if(ok)buy();});else if(confirm('شراء '+r.name+'؟'))buy();};
        lc.appendChild(card);
      });
      return;
    }
    showAway();
    var reg=typeof getLandRegion==='function'?getLandRegion():null;var lvl=typeof getLandLevel==='function'?getLandLevel():null;if(!reg||!lvl)return;
    var nxt=window.myLand.level<LAND_LEVELS.length?LAND_LEVELS[window.myLand.level]:null;
    var ms=Date.now()-(window.myLand.lastCollect||Date.now());var acc=Math.max(0,Math.floor(ms/60000*lvl.income));
    var tl=document.createElement('div');tl.style.textAlign='center';tl.style.color='#fff';tl.style.fontSize='12px';tl.style.marginBottom='8px';tl.style.textShadow='0 1px 3px rgba(0,0,0,0.8)';tl.textContent=th.name;lc.appendChild(tl);
    if(tod()==='night'){for(var si=0;si<12;si++){var st=document.createElement('div');st.className='land-star';st.innerText='✨';st.style.left=(Math.random()*90+5)+'%';st.style.top=(Math.random()*50+5)+'%';st.style.animationDelay=(Math.random()*3)+'s';st.style.fontSize=(8+Math.random()*8)+'px';lc.appendChild(st);}}
    var cre=creatures(reg.id);
    for(var ci=0;ci<3;ci++){(function(idx){var e=document.createElement('div');e.className='land-creature tappable';e.innerText=cre[idx%cre.length];e.style.left=(Math.random()*70+10)+'%';e.style.top=(Math.random()*60+20)+'%';e.style.animationDelay=(Math.random()*3)+'s';e.style.animationDuration=(5+Math.random()*3)+'s';e.dataset.taps='0';e.onclick=function(){var t=Number(e.dataset.taps||0)+1;e.dataset.taps=t;e.classList.add('pop');setTimeout(function(){e.classList.remove('pop');},300);if(t===5){var b=10+Math.floor(Math.random()*20);if(typeof addXp==='function')addXp(b);burst(10,['✨','💫']);if(typeof showToast==='function')showToast('🎉 الكائن صديقك! +'+b+' XP');}};lc.appendChild(e);})(ci);}
    var mc=document.createElement('div');mc.className='card';mc.style.flexDirection='column';mc.style.background='linear-gradient(180deg,#0f1c33ee,#1e293bee)';mc.style.border='2px solid #facc15';mc.style.padding='14px';mc.style.textAlign='center';mc.style.position='relative';mc.style.zIndex='5';
    var he=document.createElement('div');he.className='land-building-hero';he.innerText=reg.icon+lvl.icon;he.dataset.heroTaps='0';he.onclick=function(){var t=Number(he.dataset.heroTaps||0)+1;he.dataset.heroTaps=t;if(t===10){var b=50+Math.floor(Math.random()*100);if(typeof score!=='undefined')score+=b;burst(20,['💰','💎','🏆']);cin('🎁 سر مخفي! +'+b,'#4ade80');if(typeof playSound==='function')playSound('money');if(typeof save==='function')save();if(typeof updateUI==='function')updateUI();he.dataset.heroTaps='0';}};
    var inf=document.createElement('div');inf.innerHTML='<h3 style="font-size:20px;color:#facc15;margin:8px 0">'+lvl.name+' في '+reg.name+'</h3><p style="color:#4ade80;font-weight:bold;margin:4px 0">'+reg.buffText+'</p><p style="color:#94a3b8;font-size:12px;margin:4px 0">المستوى '+window.myLand.level+' / '+LAND_LEVELS.length+'</p><p style="color:#7dd3fc;font-size:13px;margin:4px 0">الدخل: '+lvl.income+' عملة/دقيقة</p><p style="color:#64748b;font-size:10px;margin:4px 0">اضغط على البناء 10 مرات لسر 🤫</p>';
    mc.appendChild(he);mc.appendChild(inf);lc.appendChild(mc);
    var cc=document.createElement('div');cc.className='card';cc.style.position='relative';cc.style.zIndex='5';cc.innerHTML='<div><h3>💰 جمع الدخل</h3><p>متراكم: <span id="landAccum">'+acc.toLocaleString()+'</span> عملة</p></div><button id="landCollectBtn" '+(acc>=10?'':'disabled')+'>جمع</button>';
    cc.querySelector('button').onclick=function(){var lv2=typeof getLandLevel==='function'?getLandLevel():null;if(!lv2)return;var ms2=Date.now()-(window.myLand.lastCollect||Date.now());var cur=Math.max(0,Math.floor(ms2/60000*lv2.income));if(cur<10)return;if(typeof score!=='undefined')score+=cur;window.myLand.lastCollect=Date.now();if(typeof playSound==='function')playSound('money');burst(15,['🪙','💰','✨']);if(typeof save==='function')save();if(typeof updateUI==='function')updateUI();if(typeof showToast==='function')showToast('+'+cur.toLocaleString()+' عملة');};
    lc.appendChild(cc);
    if(nxt){
      var uc=document.createElement('div');uc.className='card';uc.style.position='relative';uc.style.zIndex='5';var cu=typeof score!=='undefined'&&score>=nxt.cost;
      uc.innerHTML='<div><h3>⬆️ ترقية إلى '+nxt.icon+' '+nxt.name+'</h3><p>الدخل: '+nxt.income+' عملة/دقيقة</p></div><button '+(cu?'':'disabled')+'>'+nxt.cost.toLocaleString()+'</button>';
      uc.querySelector('button').onclick=function(){if(typeof score==='undefined'||score<nxt.cost)return;score-=nxt.cost;window.myLand.level++;if(typeof playSound==='function')playSound('levelup');burst(40,['⭐','🌟','✨','🎉',nxt.icon]);cin('⬆️ '+nxt.name,'#facc15');if(typeof save==='function')save();if(typeof updateUI==='function')updateUI();};
      lc.appendChild(uc);
    }else{var mx=document.createElement('div');mx.className='card';mx.style.background='linear-gradient(90deg,#78350f,#facc15)';mx.style.textAlign='center';mx.style.position='relative';mx.style.zIndex='5';mx.innerHTML='<div style="width:100%"><h3>👑 مملكتك في قمة المجد!</h3><p>وصلت لأعلى مستوى</p></div>';lc.appendChild(mx);}
    var ti=reg.price;for(var i=1;i<window.myLand.level;i++)ti+=LAND_LEVELS[i].cost;var sr=Math.floor(ti*0.7);
    var sc=document.createElement('div');sc.className='card';sc.style.position='relative';sc.style.zIndex='5';sc.innerHTML='<div><h3>🏷️ بيع الأرض</h3><p>ستستلم '+sr.toLocaleString()+' عملة (70%)</p></div><button style="background:#b91c1c">بيع</button>';
    sc.querySelector('button').onclick=function(){function sell(){if(typeof score!=='undefined')score+=sr;window.myLand=null;if(typeof save==='function')save();if(typeof updateUI==='function')updateUI();if(typeof showToast==='function')showToast('تم البيع +'+sr.toLocaleString()+' عملة');}if(window.tg&&window.tg.showConfirm)window.tg.showConfirm('بيع أرضك؟',function(ok){if(ok)sell();});else if(confirm('بيع الأرض؟'))sell();};
    lc.appendChild(sc);
  };
  if(typeof updateUI==='function')setTimeout(function(){updateUI();},200);
})();
