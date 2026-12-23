/* Wedding song: starts when the ribbon opens the invitation */
(function () {
  var overlay = document.getElementById('ribbon-overlay');
  if (!overlay) return;

  var song = new Audio('kankotri-song.mp3');   // 00:18 to 00:58 of the original
  song.preload = 'auto';

  var btn = document.createElement('button');
  btn.type = 'button';
  btn.style.cssText = 'position:fixed;right:14px;bottom:calc(14px + env(safe-area-inset-bottom,0px));' +
    'z-index:105;width:46px;height:46px;border-radius:50%;border:2px solid #fff;background:#c47862;' +
    'color:#fff;font-size:20px;cursor:pointer;box-shadow:0 6px 16px #0004;display:none';
  document.body.appendChild(btn);

  function label() {
    btn.textContent = song.paused ? '\u266A' : '\u275A\u275A';
    btn.setAttribute('aria-label', song.paused ? 'Play music' : 'Pause music');
  }
  ['play', 'pause', 'ended'].forEach(function (n) { song.addEventListener(n, label); });
  label();

  btn.addEventListener('click', function () {
    stopWaiting();
    if (song.paused) song.play(); else song.pause();
  });

  /* Phones may block sound while the finger is still dragging,
     so try again as soon as the finger lifts or the screen is tapped. */
  var events = ['pointerup', 'touchend', 'click', 'keydown'];
  function retry(e) {
    if (e.target === btn) return;
    song.play().then(stopWaiting).catch(function () {});
  }
  function stopWaiting() {
    events.forEach(function (n) { removeEventListener(n, retry, true); });
  }

  var started = false;
  new MutationObserver(function () {
    if (started || !overlay.classList.contains('opening')) return;
    started = true;
    btn.style.display = 'block';
    events.forEach(function (n) { addEventListener(n, retry, true); });
    song.play().then(stopWaiting).catch(function () {});
  }).observe(overlay, { attributes: true, attributeFilter: ['class'] });

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) song.pause();
  });
})();
