(function () {
  var ctx = null, unlocked = false, enabled = true, lastCoin = 0;

  function getCtx() {
    if (!ctx) {
      try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; }
    }
    if (ctx.state === 'suspended') { try { ctx.resume(); } catch (e) {} }
    return ctx;
  }

  function unlock() {
    if (unlocked) return;
    var c = getCtx(); if (!c) return;
    try {
      var o = c.createOscillator(), g = c.createGain();
      g.gain.value = 0.0001; o.connect(g); g.connect(c.destination);
      o.start(); o.stop(c.currentTime + 0.01); unlocked = true;
    } catch (e) {}
  }
  ['touchstart', 'mousedown', 'keydown', 'pointerdown'].forEach(function (ev) {
    document.addEventListener(ev, unlock, { passive: true });
  });

  function tone(freq, dur, type, vol, delay, sweepTo) {
    var c = getCtx(); if (!c) return;
    var t0 = c.currentTime + (delay || 0);
    var osc = c.createOscillator(), gain = c.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    if (sweepTo) osc.frequency.exponentialRampToValueAtTime(sweepTo, t0 + dur);
    var atk = Math.min(0.01, dur / 2);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol || 0.12, t0 + atk);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain); gain.connect(c.destination);
    osc.start(t0); osc.stop(t0 + dur + 0.05);
  }

  function noise(dur, vol, freq, type, delay) {
    var c = getCtx(); if (!c) return;
    var t0 = c.currentTime + (delay || 0);
    var len = Math.max(1, Math.floor(c.sampleRate * dur));
    var buf = c.createBuffer(1, len, c.sampleRate);
    var d = buf.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    var src = c.createBufferSource(); src.buffer = buf;
    var flt = c.createBiquadFilter();
    flt.type = type || 'lowpass'; flt.frequency.value = freq || 800;
    var gain = c.createGain();
    var atk = Math.min(0.01, dur / 2);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol || 0.1, t0 + atk);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(flt); flt.connect(gain); gain.connect(c.destination);
    src.start(t0);
  }

  var sounds = {
    kill: function(){ tone(180, 0.3, 'sawtooth', 0.14, 0, 60); noise(0.2, 0.12, 300, 'lowpass', 0); tone(90, 0.4, 'sine', 0.1, 0.08, 45); },
    coin: function () {
      var now = Date.now(); if (now - lastCoin < 55) return; lastCoin = now;
      tone(988, 0.07, 'triangle', 0.11, 0);
      tone(1318, 0.13, 'triangle', 0.11, 0.055);
    },
    plant: function () {
      tone(240, 0.13, 'sine', 0.1, 0, 95);
      noise(0.07, 0.035, 350, 'lowpass', 0.02);
    },
    harvest: function () {
      noise(0.09, 0.09, 1400, 'bandpass', 0);
      tone(700, 0.09, 'triangle', 0.07, 0.02, 950);
    },
    money: function () {
      tone(1568, 0.07, 'triangle', 0.12, 0);
      tone(2093, 0.09, 'triangle', 0.12, 0.06);
      tone(1568, 0.07, 'triangle', 0.1, 0.15);
      tone(2093, 0.15, 'triangle', 0.12, 0.21);
    },
    crush: function () {
      noise(0.2, 0.16, 650, 'lowpass', 0);
      tone(170, 0.16, 'sawtooth', 0.07, 0, 55);
    },
    place: function () { tone(420, 0.04, 'triangle', 0.06, 0); },
    levelup: function () {
      tone(523, 0.1, 'triangle', 0.1, 0);
      tone(659, 0.1, 'triangle', 0.1, 0.09);
      tone(784, 0.1, 'triangle', 0.1, 0.18);
      tone(1046, 0.22, 'triangle', 0.12, 0.27);
    }
  };

  window.playSound = function (name) {
    if (!enabled) return;
    try { var fn = sounds[name]; if (fn) fn(); } catch (e) {}
  };
  window.soundEnabled = function () { return enabled; };
  window.toggleSound = function () { enabled = !enabled; return enabled; };

  function addToggle() {
    var header = document.querySelector('header');
    if (!header || document.getElementById('soundToggle')) return;
    header.style.position = 'relative';
    var btn = document.createElement('button');
    btn.id = 'soundToggle';
    btn.innerText = '🔊';
    btn.style.cssText = 'position:absolute;top:5px;left:8px;background:#0f1c33cc;border:1px solid #38bdf855;color:#7dd3fc;width:28px;height:28px;border-radius:50%;font-size:13px;z-index:200;padding:0;line-height:1;cursor:pointer;';
    btn.onclick = function (e) { e.preventDefault(); e.stopPropagation(); btn.innerText = window.toggleSound() ? '🔊' : '🔇'; };
    header.appendChild(btn);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', addToggle);
  else addToggle();
})();
