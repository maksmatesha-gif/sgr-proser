document.addEventListener('DOMContentLoaded', () => {
  // Widget on homepage
  const widgetBtns = document.querySelectorAll('.widget-btn');
  const widgetResult = document.getElementById('widgetResult');
  
  const productData = {
    'food': { doc: 'Свидетельство о госрегистрации (СГР)', term: 'от 3 недель', cost: 'от 500 BYN' },
    'cosmetics': { doc: 'СГР или Декларация ТР ТС', term: 'от 1 дня (ДС) / от 3 недель (СГР)', cost: 'от 250 BYN' },
    'kids': { doc: 'СГР или Сертификат соответствия', term: 'от 5 рабочих дней', cost: 'от 350 BYN' },
    'clothes': { doc: 'Декларация или Сертификат ТР ТС', term: 'от 1 рабочего дня', cost: 'от 250 BYN' },
    'equipment': { doc: 'Декларация ТР ТС / Сертификат', term: 'от 1 рабочего дня', cost: 'от 250 BYN' },
    'construction': { doc: 'Сертификат или Декларация ТР ТС', term: 'от 3 рабочих дней', cost: 'от 350 BYN' }
  };

  if (widgetBtns.length) {
    widgetBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        widgetBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        
        const key = btn.getAttribute('data-type');
        const data = productData[key];
        
        document.getElementById('resDoc').textContent = data.doc;
        document.getElementById('resTerm').textContent = data.term;
        document.getElementById('resCost').textContent = data.cost;
        widgetResult.classList.add('show');
      });
    });
  }

  // Quiz logic is handled in guide.html (with full result rendering).
  // Do not override nextQuizStep / prevQuizStep here.

  // Smooth scroll for anchors
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const href = this.getAttribute('href');
      if (href === '#') return;
      e.preventDefault();
      const target = document.querySelector(href);
      if (target) target.scrollIntoView({ behavior: 'smooth' });
    });
  });
});

// Mobile nav
function toggleMobileNav() {
  const nav = document.getElementById('mobileNav');
  if (nav) nav.classList.toggle('open');
}

// Close mobile nav on overlay click
document.addEventListener('click', (e) => {
  const nav = document.getElementById('mobileNav');
  if (nav && nav.classList.contains('open') && e.target === nav) {
    nav.classList.remove('open');
  }
});

// Появление карточек услуг при прокрутке
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver(list => list.forEach(x => {
    if (x.isIntersecting) { x.target.classList.remove('wait'); io.unobserve(x.target); }
  }));
  document.querySelectorAll('.service-card').forEach(c => { c.classList.add('wait'); io.observe(c); });
}


// Dropdown: click to open (works on touch + desktop)
document.querySelectorAll('.nav-dropdown > a').forEach(trigger => {
  trigger.addEventListener('click', function(e) {
    e.preventDefault();
    const parent = this.parentElement;
    const wasOpen = parent.classList.contains('open');
    document.querySelectorAll('.nav-dropdown.open').forEach(d => d.classList.remove('open'));
    if (!wasOpen) parent.classList.add('open');
  });
});
document.addEventListener('click', function(e) {
  if (!e.target.closest('.nav-dropdown')) {
    document.querySelectorAll('.nav-dropdown.open').forEach(d => d.classList.remove('open'));
  }
});


// Hide contacts bar on mobile when scrolling down
(function () {
  const header = document.querySelector('.header');
  if (!header) return;
  let lastY = 0;
  const onScroll = () => {
    const y = window.scrollY || window.pageYOffset;
    if (window.innerWidth <= 992) {
      if (y > 40) header.classList.add('scrolled');
      else header.classList.remove('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
    lastY = y;
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();
})();
