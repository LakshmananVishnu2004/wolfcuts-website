document.addEventListener('DOMContentLoaded', function () {
  const form = document.getElementById('signup-form');
  const successMessage = document.getElementById('signup-success');

  // guard in case markup was changed/removed
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (successMessage) successMessage.style.display = 'block';
      form.reset();
    });
  }

  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  // Intro orchestrator
  const intro = document.getElementById('intro-overlay');
  if (!intro) return;

  const mask = intro.querySelector('.mask-rect');
  const shine = intro.querySelector('.logo-shine');
  const particles = intro.querySelector('.particles');
  const skip = document.getElementById('skip-intro');

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // remove overlay and restore scroll + remove handlers
  function cleanup() {
    try { intro.remove(); } catch (e) { intro.style.display = 'none'; }
    document.documentElement.style.overflow = '';
    document.body.style.overflow = '';
    // remove any handlers we attached
    try {
      intro.removeEventListener('click', introClickHandler);
      intro.removeEventListener('touchstart', introTouchHandler);
      if (skip) {
        skip.removeEventListener('click', skipClickHandler);
        skip.removeEventListener('touchstart', skipTouchHandler);
      }
      window.removeEventListener('keydown', escHandler);
    } catch (e) {
      /* ignore */
    }
    // clear safety timer if present
    if (safetyTimeout) clearTimeout(safetyTimeout);
  }

  function hideNow() {
    intro.classList.add('intro-fade');
    intro.setAttribute('aria-hidden', 'true');
    setTimeout(() => cleanup(), 580);
  }

  // skip handlers (support click + touch)
  const introClickHandler = (e) => { if (e.target !== skip) hideNow(); };
  const introTouchHandler = (e) => { if (e.target !== skip) { e.preventDefault(); hideNow(); } };
  const skipClickHandler = (e) => { e.stopPropagation(); hideNow(); };
  const skipTouchHandler = (e) => { e.stopPropagation(); e.preventDefault(); hideNow(); };
  const escHandler = (e) => { if (e.key === 'Escape') hideNow(); };

  intro.addEventListener('click', introClickHandler);
  intro.addEventListener('touchstart', introTouchHandler, { passive: false });
  if (skip) {
    skip.addEventListener('click', skipClickHandler);
    skip.addEventListener('touchstart', skipTouchHandler, { passive: false });
  }
  window.addEventListener('keydown', escHandler);

  (async function runIntro() {
    // safety: auto-hide after X ms if something blocks the flow
    safetyTimeout = setTimeout(() => { hideNow(); }, 6000);

    try {
      // respect reduced motion
      if (reduced) { hideNow(); return; }

      // lock scroll on both html and body
      document.documentElement.style.overflow = 'hidden';
      document.body.style.overflow = 'hidden';

      // reveal mask (animate width)
      if (mask) {
        mask.setAttribute('width', '0');
        await wait(30);
        mask.style.transition = 'width 380ms cubic-bezier(.2,.9,.3,1)';
        // set to a large width that covers the svg; keep tolerant if svg smaller
        mask.setAttribute('width', '1200');
      }

      // shine sweep and particles
      await wait(240);
      if (shine) { shine.classList.add('run'); }
      if (particles) {
        particles.querySelectorAll('*').forEach((n) => n.remove());
        // create some soft particles
        for (let i = 0; i < 8; i++) {
          const p = document.createElement('div');
          p.style.position = 'absolute';
          p.style.width = `${4 + Math.random() * 10}px`;
          p.style.height = p.style.width;
          p.style.borderRadius = '50%';
          p.style.left = `${20 + Math.random() * 60}%`;
          p.style.top = `${40 + Math.random() * 30}%`;
          p.style.background = 'rgba(255,255,255,0.06)';
          p.style.filter = 'blur(6px)';
          p.style.opacity = '0';
          p.style.transition = `transform ${900 + Math.random() * 600}ms linear, opacity 420ms ease`;
          particles.appendChild(p);
          // animate
          setTimeout(() => { p.style.opacity = '1'; p.style.transform = `translateY(-120px) translateX(${80 + Math.random() * 120}px)`; }, 30 + i * 60);
        }
      }

      // final hold then hide
      await wait(420);
      hideNow();
    } catch (err) {
      // on any unexpected error, ensure we hide and free scroll
      console.error('Intro error', err);
      hideNow();
    }
  })().catch((e) => { console.error(e); hideNow(); });

  // Mail icon fallback: some mobile browsers or webviews ignore anchor navigation on images/touches.
  // Ensure the mailto is triggered on touchstart/click as a fallback.
  try {
    const contactMail = document.getElementById('contact-mail');
    if (contactMail) {
      // make sure it's keyboard-focusable
      contactMail.setAttribute('tabindex', '0');

      const href = contactMail.getAttribute('href') || 'mailto:hello@wolfcuts.com';
      const triggerMail = (ev) => {
        try {
          // prefer a direct same-tab navigation; this works in most browsers
          window.location.assign(href);
          // safety: some environments may open a blank tab for programmatic mailto; try a replace/open fallback shortly after
          setTimeout(() => {
            try {
              window.open(href, '_self');
            } catch (err2) {
              /* ignore */
            }
          }, 200);
        } catch (err) {
          console.warn('mailto fallback failed', err);
        }
      };

      // Click: prevent default and call our robust assign
      contactMail.addEventListener('click', function (e) { e.preventDefault(); triggerMail(e); });

      // Touch: use touchend rather than touchstart to avoid interfering with default anchor behavior
      contactMail.addEventListener('touchend', function (e) { e.preventDefault(); triggerMail(e); }, { passive: false });

      // Keyboard: support Enter and Space
      contactMail.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); triggerMail(e); } });
    }
  } catch (e) {
    /* non-fatal */
  }

  // Mobile nav toggle
  try {
    const navToggle = document.getElementById('nav-toggle');
    const mainNav = document.getElementById('main-nav');
    if (navToggle && mainNav) {
      const closeNav = () => {
        mainNav.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      };
      const openNav = () => {
        mainNav.classList.add('open');
        navToggle.setAttribute('aria-expanded', 'true');
      };

      navToggle.addEventListener('click', (e) => {
        e.stopPropagation();
        if (mainNav.classList.contains('open')) closeNav(); else openNav();
      });

      // close when clicking a nav link
      mainNav.querySelectorAll('a').forEach((a) => {
        a.addEventListener('click', () => { closeNav(); });
      });

      // close on Escape or outside click
      window.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeNav(); });
      document.addEventListener('click', (e) => {
        if (!mainNav.contains(e.target) && e.target !== navToggle) closeNav();
      });
    }
  } catch (e) { /* non-fatal */ }
});
