/* ═══════════════════════════════════════════════
   CREA TU CONTENIDO — JavaScript
   Animations, interactions, scroll behaviors
   ═══════════════════════════════════════════════ */

(function () {
  'use strict';

  // ── Header scroll effect ──
  const header = document.getElementById('header');
  let lastScroll = 0;

  function handleHeaderScroll() {
    const scrollY = window.scrollY;
    if (scrollY > 60) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
    lastScroll = scrollY;
  }

  // ── Hamburger menu ──
  const hamburger = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobileMenu');

  if (hamburger && mobileMenu) {
    hamburger.addEventListener('click', function () {
      hamburger.classList.toggle('active');
      mobileMenu.classList.toggle('active');
      document.body.style.overflow = mobileMenu.classList.contains('active') ? 'hidden' : '';
    });
  }

  // Close mobile menu on nav link click
  document.querySelectorAll('[data-nav]').forEach(function (link) {
    link.addEventListener('click', function () {
      hamburger.classList.remove('active');
      mobileMenu.classList.remove('active');
      document.body.style.overflow = '';
    });
  });

  // ── Smooth scroll for anchor links ──
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#') return;
      const target = document.querySelector(targetId);
      if (target) {
        e.preventDefault();
        const headerHeight = header.offsetHeight;
        const targetPosition = target.getBoundingClientRect().top + window.scrollY - headerHeight;
        window.scrollTo({
          top: targetPosition,
          behavior: 'smooth'
        });
      }
    });
  });

  // ── Scroll reveal (Intersection Observer) ──
  const scrollRevealElements = document.querySelectorAll('.scroll-reveal');

  const revealObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.1,
    rootMargin: '0px 0px -40px 0px'
  });

  scrollRevealElements.forEach(function (el) {
    revealObserver.observe(el);
  });

  // ── Staggered reveal for grid children ──
  const grids = document.querySelectorAll('.servicios__grid, .testimoniales__grid, .voices-grid');

  grids.forEach(function (grid) {
    const gridObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          const cards = entry.target.querySelectorAll('.glass-card');
          cards.forEach(function (card, i) {
            card.style.transitionDelay = (i * 0.1) + 's';
            card.classList.add('visible');
          });
          gridObserver.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.05,
      rootMargin: '0px 0px -20px 0px'
    });

    gridObserver.observe(grid);
  });

  // ── Mobile sticky CTA — hide when footer is visible ──
  const mobileStickyBtn = document.getElementById('mobileStickyBtn');
  const footer = document.getElementById('footer');

  if (mobileStickyBtn && footer) {
    const footerObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          mobileStickyBtn.classList.add('hidden');
        } else {
          mobileStickyBtn.classList.remove('hidden');
        }
      });
    }, {
      threshold: 0.1
    });

    footerObserver.observe(footer);
  }

  // ── Parallax effect on scroll ──
  const parallaxElements = document.querySelectorAll('.hero__image-placeholder, .nosotros__image');

  function handleParallax() {
    parallaxElements.forEach(function (el) {
      const rect = el.getBoundingClientRect();
      const windowHeight = window.innerHeight;
      if (rect.top < windowHeight && rect.bottom > 0) {
        const scrolled = (rect.top - windowHeight) / (rect.height + windowHeight);
        const translate = scrolled * -40; // 10-15% parallax
        el.style.transform = 'translateY(' + translate + 'px)';
      }
    });
  }

  // ── Ticker pause on hover is CSS-only ──

  // ── Counter animation (counts up when in view) ──
  const counterEls = document.querySelectorAll('.counter-number, .counter-inline');
  const counterObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = parseInt(el.getAttribute('data-target'), 10) || 0;
      const duration = 1600;
      const start = performance.now();
      function step(now) {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.floor(eased * target);
        if (progress < 1) requestAnimationFrame(step);
        else el.textContent = target;
      }
      requestAnimationFrame(step);
      counterObserver.unobserve(el);
    });
  }, { threshold: 0.4 });
  counterEls.forEach(function (el) { counterObserver.observe(el); });

  // ── Impact strip counters ──
  const impactCounters = document.querySelectorAll('.impact-strip__value[data-counter]');
  const impactObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = parseInt(el.getAttribute('data-counter'), 10) || 0;
      const duration = 1800;
      const start = performance.now();
      function step(now) {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.floor(eased * target);
        if (progress < 1) requestAnimationFrame(step);
        else el.textContent = target;
      }
      requestAnimationFrame(step);
      impactObserver.unobserve(el);
    });
  }, { threshold: 0.5 });
  impactCounters.forEach(function (el) { impactObserver.observe(el); });

  // ── Staggered reveal for work cards ──
  const workGrids = document.querySelectorAll('.work-grid');
  workGrids.forEach(function (grid) {
    const wgObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          const cards = entry.target.querySelectorAll('.work-card');
          cards.forEach(function (card, i) {
            card.style.transitionDelay = (i * 0.12) + 's';
            card.classList.add('visible');
          });
          wgObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.05, rootMargin: '0px 0px -20px 0px' });
    wgObserver.observe(grid);
  });

  // ── Staggered reveal for voice cards ──
  const voicesGrid = document.querySelector('.voices-grid');
  if (voicesGrid) {
    const vgObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          const voices = entry.target.querySelectorAll('.voice');
          voices.forEach(function (voice, i) {
            voice.style.transitionDelay = (i * 0.1) + 's';
            voice.classList.add('visible');
          });
          vgObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.05, rootMargin: '0px 0px -20px 0px' });
    vgObserver.observe(voicesGrid);
  }

  // ── Método timeline accordion ──
  var metodoCards = document.querySelectorAll('.metodo-timeline__card[data-accordion]');
  metodoCards.forEach(function (card) {
    var step = card.closest('.metodo-timeline__step');
    card.addEventListener('click', function () {
      var isOpen = step.classList.contains('is-open');
      // Close all
      document.querySelectorAll('.metodo-timeline__step.is-open').forEach(function (s) {
        s.classList.remove('is-open');
      });
      // Open clicked if it was closed
      if (!isOpen) step.classList.add('is-open');
    });
  });
  // Open first step by default
  var firstStep = document.querySelector('.metodo-timeline__step');
  if (firstStep) firstStep.classList.add('is-open');

  // ── Contact form (email capture) ──
  const contactForm = document.getElementById('contactForm');
  const formStatus = document.getElementById('formStatus');

  if (contactForm && formStatus) {
    const submitBtn = contactForm.querySelector('.form-submit');
    const submitLabel = submitBtn ? submitBtn.querySelector('.form-submit__label') : null;
    const originalLabel = submitLabel ? submitLabel.textContent : '';

    function setStatus(state, message) {
      formStatus.className = 'form-status form-status--' + state;
      formStatus.textContent = message;
    }

    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();

      const formData = new FormData(contactForm);
      const payload = {
        nombre: (formData.get('nombre') || '').toString().trim(),
        email: (formData.get('email') || '').toString().trim(),
        servicio: (formData.get('servicio') || '').toString().trim(),
        mensaje: (formData.get('mensaje') || '').toString().trim(),
        newsletter: formData.get('newsletter') === 'on'
      };

      // Quick client-side email validation
      const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRe.test(payload.email)) {
        setStatus('error', 'Ingresá un email válido para que podamos escribirte.');
        return;
      }

      if (submitBtn) submitBtn.disabled = true;
      if (submitLabel) submitLabel.textContent = 'Enviando…';
      setStatus('loading', '');

      fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
        .then(function (res) {
          return res.json().then(function (data) {
            return { ok: res.ok, data: data };
          });
        })
        .then(function (result) {
          if (result.ok && result.data && result.data.ok) {
            contactForm.reset();
            setStatus('success', '¡Listo! Te respondemos en menos de 24hs. Revisá tu mail para no perderte el newsletter.');
          } else {
            const msg = (result.data && result.data.error) || 'No pudimos enviar el mensaje. Probá de nuevo o escribinos por WhatsApp.';
            setStatus('error', msg);
          }
        })
        .catch(function () {
          setStatus('error', 'No hay conexión. Probá de nuevo o escribinos por WhatsApp.');
        })
        .then(function () {
          if (submitBtn) submitBtn.disabled = false;
          if (submitLabel) submitLabel.textContent = originalLabel;
        });
    });
  }

  // ── Scroll progress bar ──
  const scrollProgress = document.getElementById('scrollProgress');
  function updateScrollProgress() {
    if (!scrollProgress) return;
    const h = document.documentElement;
    const max = h.scrollHeight - h.clientHeight;
    const pct = max > 0 ? (h.scrollTop / max) * 100 : 0;
    scrollProgress.style.width = pct + '%';
  }

  // ── RAF-based scroll handler ──
  let ticking = false;

  function onScroll() {
    if (!ticking) {
      requestAnimationFrame(function () {
        handleHeaderScroll();
        handleParallax();
        updateScrollProgress();
        ticking = false;
      });
      ticking = true;
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });

  // ── WhatsApp chat widget ──
  const waChat = document.getElementById('waChat');
  const waTrigger = document.getElementById('waChatTrigger');
  const waPanel = document.getElementById('waChatPanel');
  const waClose = document.getElementById('waChatClose');

  if (waChat && waTrigger && waPanel) {
    // Mensaje contextual por página: el atributo `data-wa-context` define
    // el cuerpo del último quick action (mensaje libre / contextual).
    const ctxRaw = waChat.getAttribute('data-wa-context');
    const ctxLabelMap = {
      home: 'Escribir mensaje libre',
      'community-manager': 'Pedir info de Community Manager',
      'estrategia-contenidos': 'Pedir info de Estrategia',
      'publicidad-online': 'Pedir info de Publicidad Online',
      'identidad-visual': 'Pedir info de Identidad Visual',
      'diseno-web': 'Pedir info de Diseño Web'
    };
    const page = waChat.getAttribute('data-page') || 'home';
    if (ctxRaw) {
      const ctaLink = waChat.querySelector('[data-wa-cta]');
      const ctaLabel = waChat.querySelector('[data-wa-cta-label]');
      if (ctaLink) {
        const greeting = encodeURIComponent('Hola CREA, ');
        ctaLink.href = 'https://wa.me/5491139261873?text=' + greeting + ctxRaw;
      }
      if (ctaLabel && ctxLabelMap[page]) {
        ctaLabel.textContent = ctxLabelMap[page];
      }
    }

    // Notification dot — sólo primera visita por sesión
    try {
      if (!sessionStorage.getItem('waChatSeen')) {
        waChat.setAttribute('data-unread', '1');
      }
    } catch (err) { /* sessionStorage no disponible */ }

    function openChat() {
      waChat.classList.add('is-open');
      waTrigger.setAttribute('aria-expanded', 'true');
      waPanel.setAttribute('aria-hidden', 'false');
      waChat.removeAttribute('data-unread');
      try { sessionStorage.setItem('waChatSeen', '1'); } catch (err) {}
      // Focus al primer quick action para teclado
      const firstQuick = waPanel.querySelector('.wa-chat__quick');
      if (firstQuick) {
        setTimeout(function () { firstQuick.focus(); }, 240);
      }
    }
    function closeChat() {
      waChat.classList.remove('is-open');
      waTrigger.setAttribute('aria-expanded', 'false');
      waPanel.setAttribute('aria-hidden', 'true');
      waTrigger.focus();
    }
    function toggleChat() {
      if (waChat.classList.contains('is-open')) closeChat(); else openChat();
    }

    waTrigger.addEventListener('click', toggleChat);
    if (waClose) waClose.addEventListener('click', closeChat);

    // Click fuera del widget
    document.addEventListener('click', function (e) {
      if (!waChat.classList.contains('is-open')) return;
      if (!waChat.contains(e.target)) closeChat();
    });

    // Escape cierra
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && waChat.classList.contains('is-open')) closeChat();
    });

    // Clicks en quick actions también cierran (después de abrir WhatsApp)
    waPanel.querySelectorAll('.wa-chat__quick').forEach(function (link) {
      link.addEventListener('click', function () {
        setTimeout(closeChat, 200);
      });
    });
  }

  // ── Init ──
  handleHeaderScroll();
  handleParallax();
  updateScrollProgress();

})();
