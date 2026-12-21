(function(){
  var KEY='cf_terms_v1';
  function init(){
    var m=document.getElementById('termsModal');
    if(!m) return;
    var ok=document.getElementById('termsAcceptBtn');
    var no=document.getElementById('termsDeclineBtn');
    var acc=false;
    try { acc=((window.CFStore?CFStore.get(KEY):localStorage.getItem(KEY))==='yes'); } catch(e){}
    if(!acc) m.classList.add('open'); else m.classList.remove('open');
    if(ok) ok.onclick=function(){
      try { if(window.CFStore) CFStore.set(KEY,'yes'); else localStorage.setItem(KEY,'yes'); } catch(e){}
      m.classList.remove('open');
    };
    if(no) no.onclick=function(){
      try { if(window.Telegram && Telegram.WebApp && Telegram.WebApp.close) Telegram.WebApp.close(); } catch(e){}
    };
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init);
  else init();
})();
