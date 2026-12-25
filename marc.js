/* Version de Marc : ce qui est propre à l'iPhone. */
(function () {
  'use strict';
  var iphone = /iPhone|iPod/.test(navigator.userAgent),
    pose = navigator.standalone || matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches,
    cadre = window.top !== window, // page Claude : l'installation et le hors ligne n'y marchent pas
    aide = document.getElementById('aide-installer');
  if (iphone) document.documentElement.classList.add('iphone');
  // première visite dans le navigateur : on montre tout de suite comment installer
  if (cadre) document.documentElement.classList.add('cadre');
  if (iphone && !pose && !cadre) {
    try {
      if (!localStorage.getItem('bazooking-marc.aide')) aide.hidden = false;
      localStorage.setItem('bazooking-marc.aide', '1');
    } catch (x) {
      /* stockage refusé */
    }
  }
})();
