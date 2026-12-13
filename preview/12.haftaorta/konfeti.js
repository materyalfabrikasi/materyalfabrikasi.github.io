'use strict';

let bookConfetti;

function clearBookConfetti() {
  bookConfetti?.remove();
  bookConfetti = null;
}

function celebrateBookEnd() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  clearBookConfetti();

  const layer = document.createElement('div');
  layer.setAttribute('aria-hidden', 'true');
  Object.assign(layer.style, {
    position: 'fixed',
    inset: '0',
    overflow: 'hidden',
    pointerEvents: 'none',
    zIndex: '1000'
  });
  document.body.append(layer);
  bookConfetti = layer;

  const colors = ['#7738d1', '#f65788', '#ffbe35', '#4bc9aa', '#648cf5', '#a9df51'];
  for (let index = 0; index < 48; index++) {
    const piece = document.createElement('span');
    const side = index % 2 === 0 ? -1 : 1;
    const spread = side * (9 + Math.random() * 43);
    const rise = 22 + Math.random() * 40;
    const spin = side * (310 + Math.random() * 610);
    Object.assign(piece.style, {
      position: 'absolute',
      left: side < 0 ? '36%' : '64%',
      top: '53%',
      width: index % 3 === 0 ? '7px' : '10px',
      height: index % 3 === 0 ? '7px' : '5px',
      borderRadius: index % 3 === 0 ? '50%' : '2px',
      background: colors[index % colors.length]
    });
    layer.append(piece);
    piece.animate([
      { transform: 'translate(0, 0) rotate(0deg)', opacity: 1 },
      { transform: 'translate(' + spread * .6 + 'vw, -' + rise + 'vh) rotate(' + spin * .48 + 'deg)', offset: .42 },
      { transform: 'translate(' + spread + 'vw, 49vh) rotate(' + spin + 'deg)', opacity: 0 }
    ], {
      duration: 1050 + Math.random() * 560,
      delay: Math.random() * 100,
      easing: 'cubic-bezier(.12,.55,.35,1)',
      fill: 'both'
    });
  }

  setTimeout(() => {
    if (bookConfetti === layer) clearBookConfetti();
  }, 1750);
}
