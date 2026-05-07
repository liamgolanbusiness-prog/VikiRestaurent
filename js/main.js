/* ==========================================================================
   ויקי — main.js
   ========================================================================== */
(function () {
    'use strict';

    const $ = (sel, el = document) => el.querySelector(sel);
    const $$ = (sel, el = document) => Array.from(el.querySelectorAll(sel));
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // -----------------------------------------------------------
    // 1. Year stamp
    // -----------------------------------------------------------
    const yearEl = $('#year');
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());

    // -----------------------------------------------------------
    // 2. Header scroll state
    // -----------------------------------------------------------
    const header = $('#siteHeader');
    if (header) {
        const onScroll = () => {
            header.classList.toggle('is-scrolled', window.scrollY > 24);
        };
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });
    }

    // -----------------------------------------------------------
    // 3. Mobile nav
    // -----------------------------------------------------------
    const menuToggle = $('#menuToggle');
    const mobileNav = $('#mobileNav');
    const closeMobileNav = () => {
        if (!mobileNav) return;
        mobileNav.classList.remove('is-open');
        mobileNav.setAttribute('aria-hidden', 'true');
        if (menuToggle) {
            menuToggle.classList.remove('is-open');
            menuToggle.setAttribute('aria-expanded', 'false');
            menuToggle.setAttribute('aria-label', 'פתיחת תפריט');
        }
        document.body.style.overflow = '';
    };
    const openMobileNav = () => {
        if (!mobileNav) return;
        mobileNav.classList.add('is-open');
        mobileNav.setAttribute('aria-hidden', 'false');
        if (menuToggle) {
            menuToggle.classList.add('is-open');
            menuToggle.setAttribute('aria-expanded', 'true');
            menuToggle.setAttribute('aria-label', 'סגירת תפריט');
        }
        document.body.style.overflow = 'hidden';
    };
    if (menuToggle && mobileNav) {
        menuToggle.addEventListener('click', () => {
            mobileNav.classList.contains('is-open') ? closeMobileNav() : openMobileNav();
        });
        $$('.mobile-nav__list a, .mobile-nav__cta', mobileNav).forEach((a) => {
            a.addEventListener('click', () => {
                if (a.getAttribute('href')?.startsWith('#')) closeMobileNav();
            });
        });
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && mobileNav.classList.contains('is-open')) closeMobileNav();
        });
    }

    // -----------------------------------------------------------
    // 4. Intersection Observer reveals
    // -----------------------------------------------------------
    const revealEls = $$('[data-reveal]');
    if (revealEls.length) {
        if ('IntersectionObserver' in window && !prefersReduced) {
            const io = new IntersectionObserver(
                (entries) => {
                    entries.forEach((entry) => {
                        if (entry.isIntersecting) {
                            entry.target.classList.add('is-revealed');
                            io.unobserve(entry.target);
                        }
                    });
                },
                { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
            );
            revealEls.forEach((el) => io.observe(el));
        } else {
            revealEls.forEach((el) => el.classList.add('is-revealed'));
        }
    }

    // -----------------------------------------------------------
    // 5. Parallax for atmosphere images
    // -----------------------------------------------------------
    const parallaxEls = $$('[data-parallax]');
    if (parallaxEls.length && !prefersReduced) {
        let ticking = false;
        const update = () => {
            const vh = window.innerHeight;
            parallaxEls.forEach((el) => {
                const rect = el.getBoundingClientRect();
                if (rect.bottom < 0 || rect.top > vh) return;
                const speed = parseFloat(el.dataset.parallax) || 0.1;
                const center = rect.top + rect.height / 2 - vh / 2;
                const offset = -center * speed;
                const img = el.querySelector('.atmosphere__img');
                if (img) img.style.transform = `translateY(${offset}px)`;
            });
            ticking = false;
        };
        window.addEventListener(
            'scroll',
            () => {
                if (!ticking) {
                    requestAnimationFrame(update);
                    ticking = true;
                }
            },
            { passive: true }
        );
        update();
    }

    // -----------------------------------------------------------
    // 6. Stats counter
    // -----------------------------------------------------------
    const countEls = $$('[data-count]');
    if (countEls.length && 'IntersectionObserver' in window) {
        const cio = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (!entry.isIntersecting) return;
                    const el = entry.target;
                    const target = parseFloat(el.dataset.count) || 0;
                    const dur = 1600;
                    const start = performance.now();
                    const tick = (now) => {
                        const t = Math.min(1, (now - start) / dur);
                        const eased = 1 - Math.pow(1 - t, 3);
                        const val = Math.round(target * eased);
                        el.textContent = String(val);
                        if (t < 1) requestAnimationFrame(tick);
                    };
                    if (prefersReduced) {
                        el.textContent = String(target);
                    } else {
                        requestAnimationFrame(tick);
                    }
                    cio.unobserve(el);
                });
            },
            { threshold: 0.4 }
        );
        countEls.forEach((el) => cio.observe(el));
    }

    // -----------------------------------------------------------
    // 7. Open-now status & today highlight
    // -----------------------------------------------------------
    // Hours: Sun-Thu 08:30-17:00, Fri 07:45-15:00, Sat closed
    const HOURS = {
        0: { open: '08:30', close: '17:00' }, // Sunday
        1: { open: '08:30', close: '17:00' },
        2: { open: '08:30', close: '17:00' },
        3: { open: '08:30', close: '17:00' },
        4: { open: '08:30', close: '17:00' },
        5: { open: '07:45', close: '15:00' }, // Friday
        6: null // Saturday
    };
    const HEB_DAYS = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'];

    const toMinutes = (str) => {
        const [h, m] = str.split(':').map(Number);
        return h * 60 + m;
    };

    const computeStatus = () => {
        const now = new Date();
        const day = now.getDay();
        const minutes = now.getHours() * 60 + now.getMinutes();
        const today = HOURS[day];
        if (today) {
            const o = toMinutes(today.open);
            const c = toMinutes(today.close);
            if (minutes >= o && minutes < c) {
                const closesIn = c - minutes;
                return {
                    open: true,
                    short: 'פתוח עכשיו',
                    long: `פתוח כעת · נסגר בשעה ${today.close}` + (closesIn <= 60 ? ` (בעוד ${closesIn} דק׳)` : '')
                };
            }
        }
        // Find next open
        for (let i = 1; i <= 7; i++) {
            const d = (day + i) % 7;
            if (HOURS[d]) {
                return {
                    open: false,
                    short: 'סגור כעת',
                    long: `סגור כעת · ייפתח ביום ${HEB_DAYS[d]} ב-${HOURS[d].open}`
                };
            }
        }
        return { open: false, short: 'סגור', long: 'סגור' };
    };

    const status = computeStatus();
    const liveHours = $('#liveHours');
    if (liveHours) {
        liveHours.textContent = status.short + ' · ' + (HOURS[new Date().getDay()] ? HOURS[new Date().getDay()].open + '–' + HOURS[new Date().getDay()].close : 'שבת שלום');
    }
    const heroOpen = $('#heroOpenStatus');
    if (heroOpen) heroOpen.textContent = status.short;
    const hoursCurrent = $('#hoursCurrent');
    if (hoursCurrent) {
        hoursCurrent.textContent = status.long;
        if (!status.open) hoursCurrent.classList.add('is-closed');
    }
    // Mark today in hours list
    const todayIndex = new Date().getDay();
    const todayRow = $(`.hours__row[data-day="${todayIndex}"]`);
    if (todayRow) todayRow.classList.add('is-today');

    // -----------------------------------------------------------
    // 8. Smooth scroll for hash links
    // -----------------------------------------------------------
    $$('a[href^="#"]').forEach((a) => {
        a.addEventListener('click', (e) => {
            const href = a.getAttribute('href');
            if (!href || href === '#') return;
            const target = document.querySelector(href);
            if (!target) return;
            e.preventDefault();
            const headerH = header ? header.offsetHeight : 0;
            const top = target.getBoundingClientRect().top + window.scrollY - headerH - 8;
            window.scrollTo({
                top,
                behavior: prefersReduced ? 'auto' : 'smooth'
            });
        });
    });

    // -----------------------------------------------------------
    // 9. Accessibility menu
    // -----------------------------------------------------------
    const a11yToggle = $('#a11yToggle');
    const a11yPanel = $('#a11yPanel');
    const a11yClose = $('#a11yClose');

    const STORAGE_KEY = 'viki_a11y_v1';
    const state = {
        fontScale: 1,
        contrast: false,
        light: false,
        links: false,
        motion: false,
        readable: false
    };

    const apply = () => {
        document.documentElement.style.setProperty('--font-scale', String(state.fontScale));
        document.body.classList.toggle('a11y-contrast', state.contrast);
        document.body.classList.toggle('a11y-light', state.light);
        document.body.classList.toggle('a11y-links', state.links);
        document.body.classList.toggle('a11y-no-motion', state.motion);
        document.body.classList.toggle('a11y-readable', state.readable);
        // Reflect aria-pressed
        $$('[data-a11y]').forEach((btn) => {
            const k = btn.dataset.a11y;
            if (['contrast', 'light', 'links', 'motion', 'readable'].includes(k)) {
                btn.setAttribute('aria-pressed', String(state[k]));
                btn.textContent = state[k] ? 'פעיל' : 'הפעלה';
            }
        });
    };

    const persist = () => {
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (_) {}
    };
    const restore = () => {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) return;
            Object.assign(state, JSON.parse(raw));
        } catch (_) {}
    };
    restore();
    apply();

    const openA11y = () => {
        if (!a11yPanel) return;
        a11yPanel.classList.add('is-open');
        a11yPanel.setAttribute('aria-hidden', 'false');
        if (a11yToggle) a11yToggle.setAttribute('aria-expanded', 'true');
    };
    const closeA11y = () => {
        if (!a11yPanel) return;
        a11yPanel.classList.remove('is-open');
        a11yPanel.setAttribute('aria-hidden', 'true');
        if (a11yToggle) a11yToggle.setAttribute('aria-expanded', 'false');
    };
    if (a11yToggle && a11yPanel) {
        a11yToggle.addEventListener('click', () => {
            a11yPanel.classList.contains('is-open') ? closeA11y() : openA11y();
        });
    }
    if (a11yClose) a11yClose.addEventListener('click', closeA11y);
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && a11yPanel?.classList.contains('is-open')) closeA11y();
    });
    document.addEventListener('click', (e) => {
        if (!a11yPanel?.classList.contains('is-open')) return;
        const t = e.target;
        if (a11yPanel.contains(t) || a11yToggle?.contains(t)) return;
        closeA11y();
    });

    $$('[data-a11y]').forEach((btn) => {
        btn.addEventListener('click', () => {
            const action = btn.dataset.a11y;
            switch (action) {
                case 'font-up':
                    state.fontScale = Math.min(1.4, +(state.fontScale + 0.1).toFixed(2));
                    break;
                case 'font-down':
                    state.fontScale = Math.max(0.85, +(state.fontScale - 0.1).toFixed(2));
                    break;
                case 'font-reset':
                    state.fontScale = 1;
                    break;
                case 'contrast':
                    state.contrast = !state.contrast;
                    if (state.contrast) state.light = false;
                    break;
                case 'light':
                    state.light = !state.light;
                    if (state.light) state.contrast = false;
                    break;
                case 'links':
                    state.links = !state.links;
                    break;
                case 'motion':
                    state.motion = !state.motion;
                    break;
                case 'readable':
                    state.readable = !state.readable;
                    break;
                case 'reset':
                    state.fontScale = 1;
                    state.contrast = false;
                    state.light = false;
                    state.links = false;
                    state.motion = false;
                    state.readable = false;
                    break;
            }
            apply();
            persist();
        });
    });

    const footerA11y = $('#footerA11y');
    if (footerA11y) {
        footerA11y.addEventListener('click', (e) => {
            e.preventDefault();
            openA11y();
        });
    }

    // -----------------------------------------------------------
    // 10. 3D tilt on dish cards (desktop only, no reduced motion)
    // -----------------------------------------------------------
    if (!prefersReduced && window.matchMedia('(hover: hover)').matches) {
        $$('.dish').forEach((card) => {
            card.addEventListener('mousemove', (e) => {
                const rect = card.getBoundingClientRect();
                const x = (e.clientX - rect.left) / rect.width - 0.5;
                const y = (e.clientY - rect.top) / rect.height - 0.5;
                card.style.transform = `translateY(-6px) rotateX(${(-y * 6).toFixed(2)}deg) rotateY(${(x * 6).toFixed(2)}deg)`;
            });
            card.addEventListener('mouseleave', () => {
                card.style.transform = '';
            });
        });
    }
})();
