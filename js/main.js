/**
 * Portafolio Profesional — Natalia Rebollo
 * Interacciones limpias: navegación, animaciones al scroll,
 * filtros de proyectos, reproducción fluida de videos y modal de vista previa.
 */

document.addEventListener('DOMContentLoaded', () => {
  initHeaderScroll();
  initMobileMenu();
  initScrollReveal();
  initActiveNavTracking();
  initProjectFilters();
  initSmartVideoPlayback();
  initVideoModal();
  initCopyEmail();
  initCurrentYear();
});

/* --------------------------------------------------------------------------
   Header con sombra sutil al hacer scroll
   -------------------------------------------------------------------------- */
function initHeaderScroll() {
  const header = document.getElementById('site-header');
  if (!header) return;

  const updateHeader = () => {
    header.classList.toggle('is-scrolled', window.scrollY > 12);
  };

  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });
}

/* --------------------------------------------------------------------------
   Menú de navegación móvil
   -------------------------------------------------------------------------- */
function initMobileMenu() {
  const toggleBtn = document.getElementById('menu-toggle');
  const mobileMenu = document.getElementById('mobile-menu');
  if (!toggleBtn || !mobileMenu) return;

  const setOpen = (isOpen) => {
    toggleBtn.setAttribute('aria-expanded', String(isOpen));
    toggleBtn.setAttribute(
      'aria-label',
      isOpen ? 'Cerrar menú de navegación' : 'Abrir menú de navegación'
    );
    mobileMenu.hidden = !isOpen;
  };

  toggleBtn.addEventListener('click', () => {
    const currentlyOpen = toggleBtn.getAttribute('aria-expanded') === 'true';
    setOpen(!currentlyOpen);
  });

  mobileMenu.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setOpen(false));
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && toggleBtn.getAttribute('aria-expanded') === 'true') {
      setOpen(false);
      toggleBtn.focus();
    }
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 1080 && !mobileMenu.hidden) {
      setOpen(false);
    }
  });
}

/* --------------------------------------------------------------------------
   Animaciones suaves al hacer scroll (IntersectionObserver)
   -------------------------------------------------------------------------- */
function initScrollReveal() {
  const revealElements = document.querySelectorAll('.reveal');
  if (!revealElements.length) return;

  if (!('IntersectionObserver' in window)) {
    revealElements.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.12,
      rootMargin: '0px 0px -36px 0px',
    }
  );

  revealElements.forEach((el) => observer.observe(el));
}

/* --------------------------------------------------------------------------
   Resaltado del enlace activo según la sección visible
   -------------------------------------------------------------------------- */
function initActiveNavTracking() {
  const sections = document.querySelectorAll('main section[id]');
  const navLinks = document.querySelectorAll('.main-nav .nav-link');
  if (!sections.length || !navLinks.length || !('IntersectionObserver' in window)) return;

  const setActiveLink = (sectionId) => {
    navLinks.forEach((link) => {
      const isMatch = link.getAttribute('href') === `#${sectionId}`;
      link.classList.toggle('is-active', isMatch);
    });
  };

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setActiveLink(entry.target.id);
        }
      });
    },
    {
      rootMargin: '-32% 0px -55% 0px',
      threshold: 0,
    }
  );

  sections.forEach((section) => observer.observe(section));
}

/* --------------------------------------------------------------------------
   Filtros de categoría en Proyectos Destacados
   -------------------------------------------------------------------------- */
function initProjectFilters() {
  const filterButtons = document.querySelectorAll('.filter-btn');
  const groups = document.querySelectorAll('.projects-group');
  if (!filterButtons.length || !groups.length) return;

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;

      filterButtons.forEach((item) => {
        const active = item === btn;
        item.classList.toggle('is-active', active);
        item.setAttribute('aria-selected', String(active));
      });

      groups.forEach((group) => {
        const shouldShow = filter === 'all' || group.dataset.group === filter;
        group.classList.toggle('is-hidden', !shouldShow);

        if (shouldShow) {
          group.querySelectorAll('.reveal').forEach((el) => el.classList.add('is-visible'));
          group.querySelectorAll('video').forEach((video) => {
            video.play().catch(() => {});
          });
        }
      });
    });
  });
}

/* --------------------------------------------------------------------------
   Reproducción eficiente de videos en bucle dentro del viewport
   -------------------------------------------------------------------------- */
function initSmartVideoPlayback() {
  const videos = document.querySelectorAll('.project-card video');
  if (!videos.length) return;

  videos.forEach((video) => {
    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;
  });

  if (!('IntersectionObserver' in window)) {
    videos.forEach((video) => video.play().catch(() => {}));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        const video = entry.target;
        if (entry.isIntersecting) {
          video.play().catch(() => {});
        } else {
          video.pause();
        }
      });
    },
    {
      threshold: 0.15,
    }
  );

  videos.forEach((video) => observer.observe(video));
}

/* --------------------------------------------------------------------------
   Modal / Lightbox para ver videos ampliados
   -------------------------------------------------------------------------- */
function initVideoModal() {
  const modal = document.getElementById('video-modal');
  const dialog = document.getElementById('video-modal-dialog');
  const titleEl = document.getElementById('video-modal-title');
  const player = document.getElementById('video-modal-player');
  const triggers = document.querySelectorAll('.video-expand-btn');

  if (!modal || !dialog || !titleEl || !player || !triggers.length) return;

  let lastTrigger = null;

  const openModal = (trigger) => {
    const { videoSrc, videoTitle, videoAspect } = trigger.dataset;
    if (!videoSrc) return;

    lastTrigger = trigger;
    titleEl.textContent = videoTitle || 'Vista previa del proyecto';
    dialog.classList.toggle('is-portrait', videoAspect === 'portrait');

    player.src = videoSrc;
    player.muted = true;
    player.loop = true;
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    player.play().catch(() => {});

    const closeBtn = modal.querySelector('.video-modal-close');
    if (closeBtn) closeBtn.focus();
  };

  const closeModal = () => {
    if (modal.hidden) return;
    modal.hidden = true;
    document.body.style.overflow = '';
    player.pause();
    player.removeAttribute('src');
    player.load();
    if (lastTrigger) {
      lastTrigger.focus();
      lastTrigger = null;
    }
  };

  triggers.forEach((btn) => {
    btn.addEventListener('click', () => openModal(btn));
  });

  modal.querySelectorAll('[data-close-modal]').forEach((el) => {
    el.addEventListener('click', closeModal);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !modal.hidden) {
      closeModal();
    }
  });
}

/* --------------------------------------------------------------------------
   Copiar dirección de correo al portapapeles
   -------------------------------------------------------------------------- */
function initCopyEmail() {
  const button = document.getElementById('copy-email-btn');
  const feedback = document.getElementById('copy-feedback');
  if (!button || !feedback) return;

  let timeoutId = null;

  button.addEventListener('click', async () => {
    const email = button.dataset.email || 'nataliareboll@gmail.com';
    let copied = false;

    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(email);
        copied = true;
      } catch {
        copied = false;
      }
    }

    if (!copied) {
      const tempInput = document.createElement('textarea');
      tempInput.value = email;
      tempInput.setAttribute('readonly', '');
      tempInput.style.position = 'fixed';
      tempInput.style.opacity = '0';
      document.body.appendChild(tempInput);
      tempInput.select();
      try {
        copied = document.execCommand('copy');
      } catch {
        copied = false;
      }
      document.body.removeChild(tempInput);
    }

    feedback.textContent = copied ? '¡Correo copiado!' : email;
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => {
      feedback.textContent = '';
    }, 2800);
  });
}

/* --------------------------------------------------------------------------
   Año dinámico en el footer
   -------------------------------------------------------------------------- */
function initCurrentYear() {
  const yearEl = document.getElementById('current-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
}
