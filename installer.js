/* Site public : le bouton « Installer » de l'écran titre, et le jeu sans réseau. */
(function () {
  'use strict';
  var b = document.getElementById('t-installer'),
    aide = document.getElementById('aide-installer'),
    invite = null,
    pose = matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches || navigator.standalone,
    ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1);
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(function () {});
  if (pose) return;
  if (ios) b.hidden = false;
  addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    invite = e;
    b.hidden = false;
  });
  addEventListener('appinstalled', function () {
    b.hidden = true;
  });
  b.addEventListener('click', function () {
    if (!invite) {
      aide.hidden = false;
      return;
    }
    invite.prompt();
    invite.userChoice.then(function () {
      invite = null;
      b.hidden = true;
    });
  });
  aide.addEventListener('click', function () {
    aide.hidden = true;
  });
})();
