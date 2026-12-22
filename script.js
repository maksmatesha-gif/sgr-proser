(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- Sticky header: на мобильном верхняя часть уезжает вместе со страницей (нативно, без рывков) ---------- */
  function updateStickyOffset() {
    var header = $('.header');
    if (!header) return;
    header.classList.remove('scrolled');
    var main = $('.header-main', header);
    var mobile = window.innerWidth <= 992;
    header.style.top = (mobile && main) ? (-main.offsetTop) + 'px' : '';
    var visible = (mobile && main) ? main.offsetHeight : header.offsetHeight;
    document.documentElement.style.setProperty('--sticky-offset', visible + 'px');
  }
  updateStickyOffset();
  window.addEventListener('resize', updateStickyOffset);
  window.addEventListener('orientationchange', updateStickyOffset);
  window.addEventListener('load', updateStickyOffset);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(updateStickyOffset);
  if ('ResizeObserver' in window) {
    var hdr = $('.header');
    if (hdr) new ResizeObserver(updateStickyOffset).observe(hdr);
  }

  /* ---------- Mobile nav ---------- */
  var lastFocus = null;
  window.setMobileNav = function (open) {
    var nav = document.getElementById('mobileNav');
    var btn = document.getElementById('burgerBtn');
    if (!nav) return;
    nav.classList.toggle('open', open);
    nav.setAttribute('aria-hidden', open ? 'false' : 'true');
    document.body.classList.toggle('nav-open', open);
    document.documentElement.style.overflow = open ? 'hidden' : '';
    document.body.style.overflow = open ? 'hidden' : '';
    if (btn) btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open) {
      lastFocus = document.activeElement;
      var c = $('.mobile-nav-close', nav); if (c) c.focus();
    } else if (lastFocus && lastFocus.focus) {
      lastFocus.focus(); lastFocus = null;
    }
  };
  window.toggleMobileNav = function () {
    var nav = document.getElementById('mobileNav');
    if (nav) window.setMobileNav(!nav.classList.contains('open'));
  };

  document.addEventListener('DOMContentLoaded', function () {
    var btn = document.getElementById('burgerBtn');
    if (btn) btn.addEventListener('click', function (e) { e.stopPropagation(); window.toggleMobileNav(); });
    updateStickyOffset();

    /* Widget on homepage */
    var widgetBtns = $$('.widget-btn');
    var widgetResult = document.getElementById('widgetResult');
    var productData = {
      food: { doc: 'Свидетельство о государственной регистрации (СГР)', term: 'от 3 недель', cost: 'от 500 BYN' },
      cosmetics: { doc: 'Декларация о соответствии (ДС) или Свидетельство о государственной регистрации (СГР)', term: 'от 1 дня (ДС) / от 3 недель (СГР)', cost: 'от 250 р, включая стоимость проведения лабораторных исследований' },
      household: { doc: 'Декларация о соответствии (ДС) или СГР', term: 'от 1 дня (ДС) / от 3 недель (СГР)', cost: 'от 250 BYN' },
      kids: { doc: 'СГР или Сертификат соответствия', term: 'от 5 рабочих дней', cost: 'от 350 BYN' },
      clothes: { doc: 'Декларация или Сертификат ТР ТС', term: 'от 1 рабочего дня', cost: 'от 250 BYN' },
      equipment: { doc: 'Декларация ТР ТС / Сертификат', term: 'от 1 рабочего дня', cost: 'от 250 BYN' },
      construction: { doc: 'Сертификат или Декларация ТР ТС', term: 'от 3 рабочих дней', cost: 'от 350 BYN' }
    };
    widgetBtns.forEach(function (b) {
      b.addEventListener('click', function () {
        widgetBtns.forEach(function (x) { x.classList.remove('active'); });
        b.classList.add('active');
        var data = productData[b.getAttribute('data-type')];
        if (!data) return;
        document.getElementById('resDoc').textContent = data.doc;
        document.getElementById('resTerm').textContent = data.term;
        document.getElementById('resCost').textContent = data.cost;
        if (widgetResult) widgetResult.classList.add('show');
      });
    });

    /* Entrance animations */
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if ('IntersectionObserver' in window && !reduce) {
      // Ordinary one-shot cards
      var onceTargets = $$('.service-card, .scenario-card, .advantage-card, .widget, .hero-grid > div');
      var ioOnce = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) {
            en.target.classList.add('in-view');
            ioOnce.unobserve(en.target);
          }
        });
      }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
      onceTargets.forEach(function (el) {
        el.classList.add('anim-ready');
        ioOnce.observe(el);
      });

      // Steps: observe the whole grid so all 5 cards reset/play together
      var stepsGrid = document.querySelector('.steps-grid');
      if (stepsGrid) {
        var stepCards = Array.prototype.slice.call(stepsGrid.querySelectorAll('.step-card'));
        stepCards.forEach(function (card) { card.classList.add('anim-ready'); });

        function resetSteps() {
          stepCards.forEach(function (card) {
            card.classList.remove('in-view');
            card.style.transition = 'none';
          });
          // force reflow on every card
          stepCards.forEach(function (card) { void card.offsetWidth; });
          stepCards.forEach(function (card) {
            card.style.transition = '';
          });
        }

        function playSteps() {
          resetSteps();
          // next frame — start staggered animation
          requestAnimationFrame(function () {
            requestAnimationFrame(function () {
              stepCards.forEach(function (card) { card.classList.add('in-view'); });
            });
          });
        }

        var ioSteps = new IntersectionObserver(function (entries) {
          entries.forEach(function (en) {
            if (en.isIntersecting) {
              playSteps();
            } else {
              resetSteps();
            }
          });
        }, { threshold: 0.12, rootMargin: '0px 0px -80px 0px' });
        ioSteps.observe(stepsGrid);
      }
    }
  });

  /* ---------- Якоря (#id и ./#id) с плавной прокруткой ---------- */
  document.addEventListener('click', function (e) {
    if (e.defaultPrevented) return;
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || a.getAttribute('role') === 'button') return;
    var href = a.getAttribute('href');
    if (!href || href === '#' || href.indexOf('http') === 0 || /^(tel|mailto|viber):/.test(href)) return;
    var url;
    try { url = new URL(a.href, location.href); } catch (err) { return; }
    var norm = function (p) { return p.replace(/index\.html$/, ''); };
    if (url.origin !== location.origin || norm(url.pathname) !== norm(location.pathname) || url.hash.length < 2) return;
    var target = document.getElementById(decodeURIComponent(url.hash.slice(1)));
    if (!target) return;
    e.preventDefault();
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    if (history.pushState) history.pushState(null, '', url.hash);
  });

  /* Закрытие мобильного меню */
  document.addEventListener('click', function (e) {
    var nav = document.getElementById('mobileNav');
    if (nav && nav.classList.contains('open') && e.target === nav) window.setMobileNav(false);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      window.setMobileNav(false);
      $$('.nav-dropdown.open').forEach(function (d) {
        d.classList.remove('open');
        var t = d.querySelector(':scope > a'); if (t) t.setAttribute('aria-expanded', 'false');
      });
    }
  });
  window.addEventListener('resize', function () { if (window.innerWidth > 992) window.setMobileNav(false); });

  /* ---------- Dropdown «Услуги» ---------- */
  function closeDropdowns(except) {
    $$('.nav-dropdown.open').forEach(function (d) {
      if (d === except) return;
      d.classList.remove('open');
      var t = d.querySelector(':scope > a'); if (t) t.setAttribute('aria-expanded', 'false');
    });
  }
  $$('.nav-dropdown > a').forEach(function (trigger) {
    trigger.addEventListener('click', function (e) {
      e.preventDefault();
      var parent = this.parentElement;
      var was = parent.classList.contains('open');
      closeDropdowns();
      if (!was) { parent.classList.add('open'); this.setAttribute('aria-expanded', 'true'); }
    });
  });
  document.addEventListener('click', function (e) {
    if (!e.target.closest('.nav-dropdown')) closeDropdowns();
  });

  /* ---------- FAQ-аккордеон ---------- */
  document.addEventListener('click', function (e) {
    var q = e.target.closest && e.target.closest('.faq-q');
    if (!q) return;
    var open = q.parentElement.classList.toggle('open');
    q.setAttribute('aria-expanded', open ? 'true' : 'false');
  });

  /* ---------- Карусель кейсов ---------- */
  (function () {
    var track = document.getElementById('casesCarousel');
    if (!track) return;
    var prev = $('.cases-prev'), next = $('.cases-next'), card = $('.case-card', track);
    if (!card) return;
    var step = function () { return card.offsetWidth + 16; };
    function upd() {
      if (!prev || !next) return;
      prev.disabled = track.scrollLeft <= 4;
      next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
    }
    if (prev) prev.addEventListener('click', function () { track.scrollBy({ left: -step(), behavior: 'smooth' }); });
    if (next) next.addEventListener('click', function () { track.scrollBy({ left: step(), behavior: 'smooth' }); });
    track.addEventListener('scroll', upd, { passive: true });
    window.addEventListener('resize', upd);
    upd();
  })();

  /* ---------- Карусель образцов документов ---------- */
  (function () {
    var track = document.getElementById('docCarousel');
    if (!track) return;
    var prev = $('.doc-prev'), next = $('.doc-next');
    var slides = $$('.doc-slide', track);
    if (!slides.length) return;
    var index = 0;
    function loadSlide(i) {
      if (i < 0 || i >= slides.length) return;
      var img = slides[i].querySelector('img');
      if (img && img.dataset.src && !img.dataset.loaded) { img.src = img.dataset.src; img.dataset.loaded = '1'; }
    }
    function loadAll() { slides.forEach(function (_, i) { loadSlide(i); }); }
    function upd() {
      if (prev) prev.disabled = index === 0;
      if (next) next.disabled = index === slides.length - 1;
    }
    function goTo(i) {
      if (i < 0 || i >= slides.length) return;
      index = i; loadSlide(i - 1); loadSlide(i); loadSlide(i + 1);
      track.scrollTo({ left: index * track.clientWidth, behavior: 'smooth' });
      upd();
    }
    if (prev) prev.addEventListener('click', function () { goTo(index - 1); });
    if (next) next.addEventListener('click', function () { goTo(index + 1); });
    var raf = null;
    track.addEventListener('scroll', function () {
      if (raf) return;
      raf = requestAnimationFrame(function () {
        raf = null;
        var i = Math.round(track.scrollLeft / Math.max(track.clientWidth, 1));
        if (i !== index) {
          index = Math.max(0, Math.min(slides.length - 1, i));
          loadSlide(index - 1); loadSlide(index); loadSlide(index + 1); upd();
        }
      });
    }, { passive: true });
    window.addEventListener('resize', function () { track.scrollTo({ left: index * track.clientWidth, behavior: 'auto' }); });
    loadSlide(0); loadSlide(1);
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (en) {
        if (en.some(function (x) { return x.isIntersecting; })) { loadAll(); io.disconnect(); }
      }, { rootMargin: '400px 0px' });
      io.observe(track);
    } else { loadAll(); }
    track.addEventListener('touchstart', loadAll, { once: true, passive: true });
    upd();
  })();

  /* ---------- Формы (Web3Forms) ---------- */
  (function () {
    var forms = $$('form.js-web3form');
    if (!forms.length) return;

    forms.forEach(function (form) {
      var status = $('.form-status', form);
      var btn = $('button[type="submit"]', form);
      var phone = $('input[name="phone"]', form);
      var busy = false;

      function say(text, cls, withLinks) {
        if (!status) return;
        status.textContent = text;
        status.className = 'form-status ' + (cls || '');
        if (withLinks) {
          [['Telegram', 'https://t.me/SgrProSertBelarus'], ['WhatsApp', 'https://wa.me/375298971821']].forEach(function (l) {
            status.appendChild(document.createTextNode(' '));
            var a = document.createElement('a');
            a.href = l[1]; a.target = '_blank'; a.rel = 'noopener'; a.textContent = l[0];
            status.appendChild(a);
          });
        }
        if (text && status.scrollIntoView) status.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }

      function checkPhone() {
        if (!phone) return true;
        var digits = phone.value.replace(/\D/g, '');
        var ok = digits.length >= 9 && digits.length <= 15;
        phone.setCustomValidity(ok ? '' : 'Введите номер полностью, например +375 29 123-45-67');
        return ok;
      }
      if (phone) phone.addEventListener('input', function () { phone.setCustomValidity(''); });

      form.addEventListener('submit', function (e) {
        e.preventDefault();
        if (busy) return;
        checkPhone();
        if (!form.checkValidity()) { form.reportValidity(); return; }

        var bot = form.querySelector('input[name="botcheck"]');
        var fd = new FormData(form);
        fd.set('page_url', location.href);
        fd.set('page_title', document.title);
        fd.set('consent_time', new Date().toISOString());
        try {
          if (typeof selectedCat !== 'undefined' && selectedCat) fd.set('quiz_category', selectedCat);
          if (typeof selectedOrigin !== 'undefined' && selectedOrigin) fd.set('quiz_origin', selectedOrigin);
          if (typeof selectedProto !== 'undefined' && selectedProto) fd.set('quiz_protocols', selectedProto);
        } catch (err) {}

        var orig = btn ? btn.textContent : '';
        busy = true;
        if (btn) { btn.disabled = true; btn.textContent = 'Отправляем…'; }
        say('', '');

        var ctrl = ('AbortController' in window) ? new AbortController() : null;
        var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 20000) : null;

        fetch(form.action, { method: 'POST', headers: { 'Accept': 'application/json' }, body: fd, signal: ctrl ? ctrl.signal : undefined })
          .then(function (r) {
            return r.text().then(function (txt) {
              var data = null;
              try { data = JSON.parse(txt); } catch (err) {}
              if (r.ok && data && data.success) return data;
              throw new Error((data && data.message) || ('HTTP ' + r.status));
            });
          })
          .then(function () {
            say(form.getAttribute('data-success') || 'Спасибо! Заявка отправлена.', 'ok');
            form.reset();
          })
          .catch(function () {
            say('Не удалось отправить заявку. Попробуйте ещё раз, позвоните +375 (29) 897-18-21 или напишите:', 'err', true);
          })
          .then(function () {
            if (timer) clearTimeout(timer);
            busy = false;
            if (btn) { btn.disabled = false; btn.textContent = orig; }
          });
      });
    });
  })();
})();
