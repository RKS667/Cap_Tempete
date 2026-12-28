// Avant le jeu : ce que le telephone sait faire de moins, et ce qui doit etre en place des la premiere image.
(function () {
  'use strict';
  if (typeof screen !== 'undefined' && !screen.orientation) try { Object.defineProperty(screen, 'orientation', { value: { type: innerWidth > innerHeight ? 'landscape-primary' : 'portrait-primary', angle: 0 }, configurable: true }); } catch (err) { console.info('orientation', err.message); }
})();
