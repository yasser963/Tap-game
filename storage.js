(function () {
  var tg = window.Telegram && window.Telegram.WebApp ? window.Telegram.WebApp : null;
  var hasCloud = !!(tg && tg.CloudStorage && tg.isVersionAtLeast && tg.isVersionAtLeast('6.9'));
  var pending = {};
  var DEBOUNCE = 2000;

  function rawGet(k){ try { return localStorage.getItem(k); } catch(e){ return null; } }
  function rawSet(k,v){ try { localStorage.setItem(k,v); } catch(e){} }
  function cloudGet(k,cb){
    if (!hasCloud) { cb(null); return; }
    try { tg.CloudStorage.getItem(k, function(err,val){ cb(err ? null : (val == null ? null : val)); }); }
    catch(e){ cb(null); }
  }
  function cloudSet(k,v,cb){
    if (!hasCloud) { cb && cb(); return; }
    try { tg.CloudStorage.setItem(k,v,function(){ cb && cb(); }); }
    catch(e){ cb && cb(); }
  }
  function isReset(s){
    if (!s) return false;
    try { var o = JSON.parse(s); return !!(o && o._reset); } catch(e){ return false; }
  }
  function savedAt(s){
    if (!s) return 0;
    try { var o = JSON.parse(s); return Number(o && o.savedAt) || 0; } catch(e){ return 0; }
  }

  window.CFStore = {
    get: function(k){
      var v = rawGet(k);
      if (isReset(v)) return null;
      return v;
    },
    set: function(k,v){
      rawSet(k,v);
      var prev = pending[k];
      if (prev) clearTimeout(prev);
      pending[k] = setTimeout(function(){
        delete pending[k];
        cloudSet(k, v);
      }, DEBOUNCE);
    },
    remove: function(k){
      var marker = JSON.stringify({ _reset: Date.now() });
      rawSet(k, marker);
      cloudSet(k, marker);
    },
    init: function(keys, cb){
      if (!hasCloud || !keys || !keys.length) { cb && cb(); return; }
      var left = keys.length;
      function done(){ left--; if (left <= 0) cb && cb(); }
      keys.forEach(function(k){
        cloudGet(k, function(cv){
          var lv = rawGet(k);
          var cReset = isReset(cv), lReset = isReset(lv);
          var cTs = savedAt(cv), lTs = savedAt(lv);

          if (cReset) {
            rawSet(k, cv);
          } else if (cv && !lReset && cTs >= lTs) {
            rawSet(k, cv);
          } else if (lv && !lReset && lTs > cTs) {
            cloudSet(k, lv);
          } else if (lv && lReset) {
            cloudSet(k, lv);
          }
          done();
        });
      });
    },
    isCloud: function(){ return hasCloud; }
  };
})();
