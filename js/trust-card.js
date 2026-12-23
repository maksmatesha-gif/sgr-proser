/* Наклон, блик и переход к форме для виджета «Цифровая сделка» */
(function () {
  const card = document.querySelector('.prosert-trust-card-box');
  if (!card) return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const desktop = matchMedia('(min-width: 768px) and (hover: hover) and (pointer: fine)');
  const MAX = 4.5; // максимальный угол наклона, градусы

  card.addEventListener('pointermove', (e) => {
    if (!desktop.matches || calm.matches) return;
    const r = card.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    card.classList.add('is-moving');
    card.style.setProperty('--mx', x * 100 + '%');
    card.style.setProperty('--my', y * 100 + '%');
    card.style.transform = `rotateX(${(0.5 - y) * 2 * MAX}deg) rotateY(${(x - 0.5) * 2 * MAX}deg)`;
  });
  card.addEventListener('pointerleave', () => {
    card.classList.remove('is-moving');
    card.style.transform = '';
  });

  /* Клик: событие prosert:contract-sample. Чтобы открыть свой образец:
     document.addEventListener('prosert:contract-sample', e => { e.preventDefault(); ... }); */
  card.addEventListener('click', (e) => {
    e.preventDefault();
    const event = new CustomEvent('prosert:contract-sample', { bubbles: true, cancelable: true });
    if (card.dispatchEvent(event)) {
      (document.getElementById('final-form') || document.querySelector('.form-box'))?.scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth' });
    }
  });

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([en]) => card.classList.toggle('is-paused', !en.isIntersecting)).observe(card);
  }
})();
