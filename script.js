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

    document.querySelectorAll('.service-card, .scenario-card, .step-card, .advantage-card, .widget, .hero-grid > div').forEach(el => {
      el.classList.add('anim-ready');
      animObserver.observe(el);
    });
  } else {
    document.querySelectorAll('.anim-ready').forEach(el => el.classList.add('in-view'));
  }
});

// Mobile nav
function setMobileNav(open) {
  const nav = document.getElementById('mobileNav');
  const btn = document.getElementById('burgerBtn');
  if (!nav) return;
  nav.classList.toggle('open', open);
  document.body.classList.toggle('nav-open', open);
  document.body.style.overflow = open ? 'hidden' : '';
  if (btn) btn.setAttribute('aria-expanded', open ? 'true' : 'false');
}
function toggleMobileNav() {
  const nav = document.getElementById('mobileNav');
  if (!nav) return;
  setMobileNav(!nav.classList.contains('open'));
}
document.addEventListener('DOMContentLoaded', () => {
  const btn = document.getElementById('burgerBtn');
  if (btn) btn.addEventListener('click', (e) => { e.stopPropagation(); toggleMobileNav(); });
});
// Close on overlay click
document.addEventListener('click', (e) => {
  const nav = document.getElementById('mobileNav');
  if (nav && nav.classList.contains('open') && e.target === nav) setMobileNav(false);
});
// Close on Escape or when resized to desktop
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMobileNav(false); });
window.addEventListener('resize', () => { if (window.innerWidth > 992) setMobileNav(false); });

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


// Document samples carousel — swipe + buttons, images load before they are needed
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
  function loadAll() { slides.forEach((_, i) => loadSlide(i)); }

  function updateButtons() {
    if (prev) prev.disabled = index === 0;
    if (next) next.disabled = index === slides.length - 1;
  }

  function goTo(i) {
    if (i < 0 || i >= slides.length) return;
    index = i;
    loadSlide(index - 1); loadSlide(index); loadSlide(index + 1);
    track.scrollTo({ left: index * track.clientWidth, behavior: 'smooth' });
    updateButtons();
  }

  if (prev) prev.addEventListener('click', () => goTo(index - 1));
  if (next) next.addEventListener('click', () => goTo(index + 1));

  // keep index in sync when the user swipes with a finger
  let raf = null;
  track.addEventListener('scroll', () => {
    if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = null;
      const i = Math.round(track.scrollLeft / Math.max(track.clientWidth, 1));
      if (i !== index) {
        index = Math.max(0, Math.min(slides.length - 1, i));
        loadSlide(index - 1); loadSlide(index); loadSlide(index + 1);
        updateButtons();
      }
    });
  }, { passive: true });
  window.addEventListener('resize', () => {
    track.scrollTo({ left: index * track.clientWidth, behavior: 'auto' });
  });

  // load every slide shortly before the block scrolls into view (files are small)
  loadSlide(0); loadSlide(1);
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      if (entries.some(e => e.isIntersecting)) { loadAll(); io.disconnect(); }
    }, { rootMargin: '400px 0px' });
    io.observe(track);
  } else {
    loadAll();
  }
  track.addEventListener('touchstart', loadAll, { once: true, passive: true });
  updateButtons();
})();

// Web3Forms: отправка заявок без перезагрузки страницы
(function () {
  var forms = document.querySelectorAll('form.js-web3form');
  if (!forms.length) return;
  forms.forEach(function (form) {
    var status = form.querySelector('.form-status');
    var btn = form.querySelector('button[type="submit"]');
    function say(text, cls) {
      if (!status) return;
      status.textContent = text;
      status.className = 'form-status ' + (cls || '');
    }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      var fd = new FormData(form);
      fd.set('page_url', location.href);
      fd.set('consent_time', new Date().toISOString());
      try {
        if (typeof selectedCat !== 'undefined' && selectedCat) fd.set('quiz_category', selectedCat);
        if (typeof selectedOrigin !== 'undefined' && selectedOrigin) fd.set('quiz_origin', selectedOrigin);
        if (typeof selectedProto !== 'undefined' && selectedProto) fd.set('quiz_protocols', selectedProto);
      } catch (err) {}
      var origText = btn ? btn.textContent : '';
      if (btn) { btn.disabled = true; btn.textContent = 'Отправляем…'; }
      say('', '');
      fetch(form.action, {
        method: 'POST',
        headers: { 'Accept': 'application/json' },
        body: fd
      }).then(function (r) { return r.json(); }).then(function (data) {
        if (data && data.success) {
          say(form.getAttribute('data-success') || 'Спасибо! Заявка отправлена.', 'ok');
          form.reset();
        } else {
          throw new Error((data && data.message) || 'error');
        }
      }).catch(function () {
        say('Не удалось отправить заявку. Попробуйте ещё раз или позвоните: +375 (29) 897-18-21.', 'err');
      }).then(function () {
        if (btn) { btn.disabled = false; btn.textContent = origText; }
      });
    });
  });
})();
