document.addEventListener('DOMContentLoaded', () => {
    const body = document.body;
    const navbar = document.querySelector('.navbar');
    const hamburger = document.querySelector('.hamburger-menu');
    const navLinks = document.querySelector('.nav-links');
    const allNavLinks = document.querySelectorAll('.nav-link');
    const themeToggle = document.querySelector('.theme-toggle');

    // ======== 1. LÓGICA DEL MENÚ HAMBURGUESA (MÓVIL) ========
    const setNavOpen = (shouldOpen) => {
        if (!hamburger || !navLinks) return;
        navLinks.classList.toggle('nav-active', shouldOpen);
        hamburger.classList.toggle('toggle', shouldOpen);
        hamburger.setAttribute('aria-expanded', shouldOpen ? 'true' : 'false');
        if (shouldOpen) {
            navLinks.querySelector('a')?.focus();
        }
    };

    if (hamburger && navLinks) {
        hamburger.addEventListener('click', () => {
            const isOpen = navLinks.classList.contains('nav-active');
            setNavOpen(!isOpen);
        });

        hamburger.addEventListener('keydown', (event) => {
            if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                const isOpen = navLinks.classList.contains('nav-active');
                setNavOpen(!isOpen);
            }
        });
    }

    allNavLinks.forEach(link => {
        link.addEventListener('click', () => {
            if (navLinks?.classList.contains('nav-active')) {
                setNavOpen(false);
            }
        });
    });

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && navLinks?.classList.contains('nav-active')) {
            setNavOpen(false);
            hamburger?.focus();
        }
    });

    // ======== 2. LÓGICA DEL CAMBIO DE TEMA ========
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const storedTheme = localStorage.getItem('portfolio-theme');

    const updateToggleVisual = (theme) => {
        if (!themeToggle) return;
        const icon = themeToggle.querySelector('i');
        if (!icon) return;
        icon.classList.remove('fa-sun', 'fa-moon');
        if (theme === 'dark') {
            icon.classList.add('fa-sun');
            themeToggle.setAttribute('aria-label', 'Cambiar a modo claro');
            themeToggle.setAttribute('aria-pressed', 'true');
        } else {
            icon.classList.add('fa-moon');
            themeToggle.setAttribute('aria-label', 'Cambiar a modo oscuro');
            themeToggle.setAttribute('aria-pressed', 'false');
        }
    };

    const applyTheme = (theme) => {
        if (theme === 'dark' || theme === 'light') {
            body.dataset.theme = theme;
            localStorage.setItem('portfolio-theme', theme);
            updateToggleVisual(theme);
        } else {
            body.removeAttribute('data-theme');
            localStorage.removeItem('portfolio-theme');
            updateToggleVisual(mediaQuery.matches ? 'dark' : 'light');
        }
    };

    if (storedTheme === 'light' || storedTheme === 'dark') {
        applyTheme(storedTheme);
    } else {
        updateToggleVisual(mediaQuery.matches ? 'dark' : 'light');
    }

    mediaQuery.addEventListener('change', (event) => {
        if (!localStorage.getItem('portfolio-theme')) {
            updateToggleVisual(event.matches ? 'dark' : 'light');
        }
    });

    themeToggle?.addEventListener('click', () => {
        const currentPreference = body.dataset.theme || (mediaQuery.matches ? 'dark' : 'light');
        const nextTheme = currentPreference === 'dark' ? 'light' : 'dark';
        applyTheme(nextTheme);
    });

    // ======== 3. LÓGICA DE FILTRO DE PROYECTOS DINÁMICO ========
    const filterContainer = document.querySelector('#filter-buttons');
    const filterBtns = document.querySelectorAll('.filter-btn');
    const projectCards = document.querySelectorAll('.project-card');

    const setActiveFilter = (filterValue, triggerBtn) => {
        filterBtns.forEach(btn => {
            const isActive = btn === triggerBtn;
            btn.classList.toggle('active', isActive);
            btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
        });

        projectCards.forEach(card => {
            const categories = card.dataset.category.split(' ').filter(Boolean);
            const shouldShow = filterValue === 'all' || categories.includes(filterValue);
            card.style.display = shouldShow ? 'grid' : 'none';
        });
    };

    if (filterContainer && filterBtns.length && projectCards.length) {
        filterBtns.forEach(btn => btn.setAttribute('aria-pressed', btn.classList.contains('active') ? 'true' : 'false'));

        const defaultBtn = document.querySelector('.filter-btn.active');
        if (defaultBtn instanceof HTMLElement) {
            setActiveFilter(defaultBtn.dataset.filter, defaultBtn);
        }

        filterContainer.addEventListener('click', (event) => {
            if (!(event.target instanceof HTMLElement) || !event.target.matches('.filter-btn')) return;
            const filterValue = event.target.dataset.filter;
            setActiveFilter(filterValue, event.target);
        });

        filterContainer.addEventListener('keydown', (event) => {
            const btnArray = Array.from(filterBtns);
            const currentIndex = btnArray.indexOf(document.activeElement);
            if (currentIndex === -1) return;

            let nextIndex = currentIndex;
            if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
                nextIndex = (currentIndex + 1) % btnArray.length;
                btnArray[nextIndex].focus();
                event.preventDefault();
            } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
                nextIndex = (currentIndex - 1 + btnArray.length) % btnArray.length;
                btnArray[nextIndex].focus();
                event.preventDefault();
            }
        });
    }

    // ======== 4. LÓGICA DE SCROLL Y NAVIGACIÓN ACTIVA ========
    const sections = document.querySelectorAll('section[id], header#home');

    const handleScroll = () => {
        if (navbar) {
            navbar.classList.toggle('navbar-scrolled', window.scrollY > 24);
        }

        if (!sections.length || !allNavLinks.length) return;

        const offset = (navbar?.offsetHeight || 70) + 6;
        let currentSectionId = '';

        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            if (window.scrollY >= sectionTop - offset && window.scrollY < sectionTop + sectionHeight - offset) {
                currentSectionId = section.getAttribute('id') || '';
            }
        });

        allNavLinks.forEach(link => {
            const isActive = link.getAttribute('href') === `#${currentSectionId}`;
            link.classList.toggle('active', isActive);
            if (isActive) {
                link.setAttribute('aria-current', 'true');
            } else {
                link.removeAttribute('aria-current');
            }
        });
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });

    // ======== 5. ANIMACIONES DE APARICIÓN ========
    const revealElements = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window && revealElements.length) {
        const observer = new IntersectionObserver((entries, obs) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    obs.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.2,
            rootMargin: '0px 0px -40px 0px'
        });

        revealElements.forEach(element => observer.observe(element));
    } else {
        revealElements.forEach(element => element.classList.add('is-visible'));
    }

    // ======== 6. FORMULARIO DE NEWSLETTER ========
    const newsletterForm = document.querySelector('.newsletter-form');
    if (newsletterForm) {
        const statusMessage = document.createElement('p');
        statusMessage.className = 'form-message';
        statusMessage.setAttribute('role', 'status');
        statusMessage.hidden = true;
        newsletterForm.append(statusMessage);

        newsletterForm.addEventListener('submit', (event) => {
            event.preventDefault();
            const emailField = newsletterForm.querySelector('input[type="email"]');
            const emailValue = emailField?.value.trim() || '';
            const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailValue);

            if (!isValidEmail) {
                statusMessage.hidden = false;
                statusMessage.textContent = 'Por favor, introduce un correo válido.';
                statusMessage.classList.remove('form-message--success');
                return;
            }
            statusMessage.hidden = false;
            statusMessage.classList.remove('form-message--success');
            statusMessage.textContent = '¡Gracias! Te avisaré en cuanto publique nuevos contenidos.';
            statusMessage.classList.add('form-message--success');
            newsletterForm.reset();
        });
    }
});
