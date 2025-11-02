document.addEventListener('DOMContentLoaded', () => {
  const html = document.documentElement;
  const body = document.body;
  const navToggle = document.querySelector('.nav-toggle');
  const navLinksContainer = document.getElementById('nav-menu');
  const navLinks = navLinksContainer ? Array.from(navLinksContainer.querySelectorAll('a')) : [];
  const themeToggle = document.getElementById('theme-toggle');
  const filterButtons = document.querySelectorAll('.filter button');
  const projectCards = document.querySelectorAll('.project-card');
  const sections = document.querySelectorAll('main section[id]');
  const newsletterForm = document.getElementById('newsletter-form');
  const newsletterEmail = document.getElementById('newsletter-email');
  const newsletterFeedback = document.querySelector('.form-feedback');
  const currentYearEl = document.getElementById('year');

  const setNavOpen = (open) => {
    body.classList.toggle('nav-open', open);
    if (navToggle) {
      navToggle.setAttribute('aria-expanded', String(open));
      navToggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    }
  };

  if (navToggle) {
    navToggle.addEventListener('click', () => {
      const isOpen = body.classList.contains('nav-open');
      setNavOpen(!isOpen);
    });
  }

  if (navLinksContainer) {
    navLinksContainer.addEventListener('click', (event) => {
      const target = event.target;
      if (target instanceof HTMLElement && target.tagName === 'A') {
        setNavOpen(false);
      }
    });
  }

  const updateThemeToggle = (theme) => {
    if (!themeToggle) return;
    const icon = themeToggle.querySelector('i');
    if (theme === 'dark') {
      themeToggle.setAttribute('aria-label', 'Cambiar a tema claro');
      themeToggle.setAttribute('aria-pressed', 'true');
      if (icon) {
        icon.classList.remove('fa-moon');
        icon.classList.add('fa-sun');
      }
    } else {
      themeToggle.setAttribute('aria-label', 'Cambiar a tema oscuro');
      themeToggle.setAttribute('aria-pressed', 'false');
      if (icon) {
        icon.classList.remove('fa-sun');
        icon.classList.add('fa-moon');
      }
    }
  };

  const applyTheme = (theme) => {
    html.dataset.theme = theme;
    localStorage.setItem('preferred-theme', theme);
    updateThemeToggle(theme);
  };

  const getInitialTheme = () => {
    const stored = localStorage.getItem('preferred-theme');
    if (stored === 'dark' || stored === 'light') return stored;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  };

  const initialTheme = getInitialTheme();
  applyTheme(initialTheme);

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const nextTheme = html.dataset.theme === 'dark' ? 'light' : 'dark';
      applyTheme(nextTheme);
    });
  }

  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (event) => {
    const stored = localStorage.getItem('preferred-theme');
    if (!stored) {
      applyTheme(event.matches ? 'dark' : 'light');
    }
  });

  const setActiveFilter = (filter) => {
    filterButtons.forEach((button) => {
      const isActive = button.dataset.filter === filter;
      button.setAttribute('aria-pressed', String(isActive));
    });

    projectCards.forEach((card) => {
      const category = card.dataset.category;
      const shouldHide = filter !== 'all' && category !== filter;
      card.toggleAttribute('hidden', shouldHide);
      if (!shouldHide) {
        card.classList.add('is-visible');
      }
    });
  };

  if (filterButtons.length) {
    filterButtons.forEach((button) => {
      button.addEventListener('click', () => {
        const filter = button.dataset.filter ?? 'all';
        setActiveFilter(filter);
      });
      button.addEventListener('keyup', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          const filter = button.dataset.filter ?? 'all';
          setActiveFilter(filter);
        }
      });
    });
    setActiveFilter('all');
  }

  if (sections.length && navLinks.length) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const id = entry.target.getAttribute('id');
          if (!id) return;
          const matchingLink = navLinks.find((link) => link.getAttribute('href') === `#${id}`);
          if (!matchingLink) return;

          if (entry.isIntersecting) {
            navLinks.forEach((link) => link.classList.remove('active'));
            matchingLink.classList.add('active');
          }
        });
      },
      {
        rootMargin: '-40% 0px -55% 0px',
        threshold: 0.2,
      }
    );

    sections.forEach((section) => observer.observe(section));
  }

  const revealElements = document.querySelectorAll('[data-reveal]');
  if (revealElements.length) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: '0px 0px -10% 0px' }
    );

    revealElements.forEach((element) => revealObserver.observe(element));
  }

  if (newsletterForm && newsletterEmail && newsletterFeedback) {
    const validateEmail = (value) => {
      const emailRegex = /^(?:[a-zA-Z0-9_!#$%&'*+/=?`{|}~^.-]+)@(?:[a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}$/;
      return emailRegex.test(value.trim());
    };

    newsletterForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const value = newsletterEmail.value;
      if (!validateEmail(value)) {
        newsletterFeedback.textContent = 'Por favor, introduce un correo válido.';
        newsletterFeedback.style.color = '#ef4444';
        newsletterEmail.setAttribute('aria-invalid', 'true');
        return;
      }

      newsletterFeedback.textContent = '¡Gracias! Te escribiré pronto con novedades.';
      newsletterFeedback.style.color = '#16a34a';
      newsletterEmail.value = '';
      newsletterEmail.removeAttribute('aria-invalid');
    });

    newsletterEmail.addEventListener('input', () => {
      newsletterFeedback.textContent = '';
      newsletterFeedback.style.color = '';
      newsletterEmail.removeAttribute('aria-invalid');
    });
  }

  if (currentYearEl) {
    currentYearEl.textContent = new Date().getFullYear();
  }
});
