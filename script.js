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

  // Entrance animations for hero and cards
  if ('IntersectionObserver' in window) {
    const animObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          animObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    document.querySelectorAll('.service-card, .scenario-card, .case-card, .step-card, .advantage-card, .widget, .hero-grid > div, .doc-mock').forEach(el => {
      el.classList.add('anim-ready');
      animObserver.observe(el);
    });
  } else {
    document.querySelectorAll('.anim-ready').forEach(el => el.classList.add('in-view'));
  }
});

// Mobile nav
function toggleMobileNav() {
  const nav = document.getElementById('mobileNav');
  if (!nav) return;
  const isOpen = nav.classList.toggle('open');
  document.body.classList.toggle('nav-open', isOpen);
  // Prevent body scroll when menu open
  document.body.style.overflow = isOpen ? 'hidden' : '';
}

// Close mobile nav on overlay click
document.addEventListener('click', (e) => {
  const nav = document.getElementById('mobileNav');
  if (nav && nav.classList.contains('open') && e.target === nav) {
    nav.classList.remove('open');
    document.body.classList.remove('nav-open');
    document.body.style.overflow = '';
  }
});

// Close on Escape
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    const nav = document.getElementById('mobileNav');
    if (nav && nav.classList.contains('open')) {
      nav.classList.remove('open');
      document.body.classList.remove('nav-open');
      document.body.style.overflow = '';
    }
  }
});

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

// Smooth hide of header-top (phones + logo) on scroll — no jerks
(function () {
  const header = document.querySelector('.header');
  if (!header) return;
  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const y = window.scrollY || window.pageYOffset;
      if (window.innerWidth <= 992) {
        if (y > 30) {
          header.classList.add('scrolled');
        } else {
          header.classList.remove('scrolled');
        }
      } else {
        header.classList.remove('scrolled');
      }
      ticking = false;
    });
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();
})();


// Cases carousel
(function () {
  const track = document.getElementById('casesCarousel');
  if (!track) return;
  const prev = document.querySelector('.cases-prev');
  const next = document.querySelector('.cases-next');
  const card = track.querySelector('.case-card');
  if (!card) return;

  const scrollBy = () => {
    const gap = 16;
    return card.offsetWidth + gap;
  };

  const updateButtons = () => {
    if (!prev || !next) return;
    prev.disabled = track.scrollLeft <= 4;
    next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
  };

  if (prev) prev.addEventListener('click', () => {
    track.scrollBy({ left: -scrollBy(), behavior: 'smooth' });
  });
  if (next) next.addEventListener('click', () => {
    track.scrollBy({ left: scrollBy(), behavior: 'smooth' });
  });

  track.addEventListener('scroll', updateButtons, { passive: true });
  window.addEventListener('resize', updateButtons);
  updateButtons();
})();


// Document samples carousel — load next image only when needed
(function () {
  const track = document.getElementById('docCarousel');
  if (!track) return;
  const prev = document.querySelector('.doc-prev');
  const next = document.querySelector('.doc-next');
  const slides = Array.from(track.querySelectorAll('.doc-slide'));
  if (!slides.length) return;

  let index = 0;

  function loadSlide(i) {
    if (i < 0 || i >= slides.length) return;
    const img = slides[i].querySelector('img');
    if (img && img.dataset.src && !img.dataset.loaded) {
      img.src = img.dataset.src;
      img.dataset.loaded = '1';
    }
  }

  function goTo(i) {
    if (i < 0 || i >= slides.length) return;
    index = i;
    loadSlide(index);
    // preload neighbour
    loadSlide(index + 1);
    loadSlide(index - 1);
    const w = track.clientWidth;
    track.scrollTo({ left: index * w, behavior: 'smooth' });
    if (prev) prev.disabled = index === 0;
    if (next) next.disabled = index === slides.length - 1;
  }

  if (prev) prev.addEventListener('click', () => goTo(index - 1));
  if (next) next.addEventListener('click', () => goTo(index + 1));

  // init
  loadSlide(0);
  loadSlide(1); // optional: preload second for faster first click
  if (prev) prev.disabled = true;
})();
