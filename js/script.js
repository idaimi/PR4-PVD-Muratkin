// (function () {
//     const components = [
//         { selector: '[data-action="open-menu"]', label: 'Бургер-меню' },
//         { selector: '[data-slider]', label: 'Слайдер' },
//         { selector: '[data-slider-btn]', label: 'Кнопки слайдера' },
//         { selector: '[data-slider-track]', label: 'Трек слайдера' },
//         { selector: '[data-slide]', label: 'Слайды' },
//         { selector: '[data-accordeon]', label: 'Аккордеон' },
//         { selector: '[data-tab]', label: 'Кнопки табов' },
//         { selector: '[data-tab-content]', label: 'Контент табов' }
//     ];

//     let report = 'Диагностика компонентов:\n';

//     components.forEach(({ selector, label }) => {
//         const count = document.querySelectorAll(selector).length;
//         const status = count > 0 ? 'Есть' : 'Нет';
//         report += `${status} ${label}: ${count}\n`;
//     });

//     console.log(report);
// })();

// --- Блокировка скролла --- //
function setScrollLock(lock) {
    const isLocked = lock || nav.classList.contains('open');
    document.documentElement.classList.toggle('no-scroll', isLocked);
}

// --- Бургер --- //
const overlay = document.querySelector('.menu-overlay');
const header = document.querySelector('header');
const burger = document.querySelector('[data-action="open-menu"]');
const nav = document.querySelector('header nav');
const mobileMq = window.matchMedia('(max-width: 320px)');

function setMenu(open) {
    header.style.height = open ? '65vh' : '';
    burger.classList.toggle('open', open);
    nav.classList.toggle('open', open);
    overlay.classList.toggle('active', open);
    burger.setAttribute('aria-expanded', String(open));
    setScrollLock(open);
}

burger.addEventListener('click', () => {
    setMenu(!nav.classList.contains('open'));
});

overlay.addEventListener('click', () => {
    setMenu(false);
});

nav.addEventListener('click', (e) => {
    if (e.target.closest('a, #learn-btn-mobile')) setMenu(false);
});

mobileMq.addEventListener('change', (e) => {
    if (!e.matches) setMenu(false);
});

// --- Слайдер --- //
document.querySelectorAll('[data-slider]').forEach((slider) => {
    const track = slider.querySelector('[data-slider-track]');
    const prevButton = slider.querySelector('[data-slider-btn="prev"]');
    const nextButton = slider.querySelector('[data-slider-btn="next"]');

    let isAnimating = false;
    const duration = 450;

    function getStep() {
        const slide = track.firstElementChild;

        const slideWidth = slide.getBoundingClientRect().width;
        const gap = parseFloat(getComputedStyle(track).columnGap) || 0;

        return slideWidth + gap;
    }

    function animate(callback) {
        let finished = false;

        function finish() {
            if (finished) return;
            finished = true;
            track.removeEventListener('transitionend', onEnd);
            callback();
            isAnimating = false;
        }

        function onEnd(event) {
            if (event.target === track && event.propertyName === 'transform') {
                finish();
            }
        }

        track.addEventListener('transitionend', onEnd);
    }

    function nextSlide() {
        if (isAnimating) return;

        const first = track.firstElementChild;
        const step = getStep();

        if (!first || !step) return;

        isAnimating = true;

        const clone = first.cloneNode(true);
        clone.setAttribute('aria-hidden', 'true');
        track.appendChild(clone);

        track.style.transition = 'none';
        track.style.transform = 'translateX(0)';
        track.offsetHeight;

        track.style.transition = `transform ${duration}ms ease`;
        track.style.transform = `translateX(-${step}px)`;

        animate(() => {
            track.style.transition = 'none';

            first.remove();
            clone.remove();
            track.appendChild(first);

            track.style.transform = 'translateX(0)';
            track.offsetHeight;
            track.style.transition = '';
        });
    }

    function prevSlide() {
        if (isAnimating) return;

        const last = track.lastElementChild;
        const step = getStep();

        if (!last || !step) return;

        isAnimating = true;

        const clone = last.cloneNode(true);
        clone.setAttribute('aria-hidden', 'true');
        track.insertBefore(clone, track.firstElementChild);

        track.style.transition = 'none';
        track.style.transform = `translateX(-${step}px)`;
        track.offsetHeight;

        track.style.transition = `transform ${duration}ms ease`;
        track.style.transform = 'translateX(0)';

        animate(() => {
            track.style.transition = 'none';

            clone.remove();
            track.insertBefore(last, track.firstElementChild);

            track.style.transform = 'translateX(0)';
            track.offsetHeight;
            track.style.transition = '';
        });
    }

    nextButton.addEventListener('click', nextSlide);
    prevButton.addEventListener('click', prevSlide);
});

// --- Аккордеон --- //
const accordeonBlocks = document.querySelectorAll('[data-accordeon]');

function setAccordeon(block, open) {
    block.classList.toggle('open', open);
    block.querySelector('.btn').setAttribute('aria-expanded', String(open));
    block.querySelector('.accordeon-content').inert = !open;
}

accordeonBlocks.forEach((block, i) => {
    const btn = block.querySelector('.btn');
    const content = block.querySelector('.accordeon-content');

    content.id = `accordeon-content-${i}`;
    btn.setAttribute('aria-controls', content.id);
    setAccordeon(block, false);

    block.addEventListener('click', (e) => {
        if (e.target.closest('.accordeon-content')) return;

        const willOpen = !block.classList.contains('open');
        accordeonBlocks.forEach((b) => setAccordeon(b, b === block ? willOpen : false));
    });
});

// --- Резерв высоты аккордеона --- //
const accordeonWrap = document.querySelector('.accordeon-wrap');
const noReserveMq = window.matchMedia('(max-width: 768px)');

function reserveAccordeonHeight() {
    accordeonWrap.style.minHeight = '';
    if (noReserveMq.matches) return;
    accordeonWrap.classList.add('measuring');
    const fullHeight = accordeonWrap.offsetHeight;
    accordeonWrap.classList.remove('measuring');
    accordeonWrap.style.minHeight = `${fullHeight}px`;
}

reserveAccordeonHeight();
document.fonts.ready.then(reserveAccordeonHeight);
window.addEventListener('load', reserveAccordeonHeight);
window.addEventListener('resize', reserveAccordeonHeight);

// --- Табы --- //
const tabsBg = document.getElementById('tabs-bg');
const tabButtons = document.querySelectorAll('[data-tab]');
const tabPanels = document.querySelectorAll('[data-tab-content]');

function moveTabsBg(tab, animate = true) {
    const pad = parseFloat(getComputedStyle(tabsBg).getPropertyValue('--tab-pad')) || 0;

    if (!animate) tabsBg.style.transition = 'none';
    tabsBg.style.left = `${tab.offsetLeft - pad}px`;
    tabsBg.style.width = `${tab.offsetWidth + pad * 2}px`;
    if (!animate) {
        tabsBg.offsetWidth;
        tabsBg.style.transition = '';
    }
}

function setTab(name, animate = true) {
    let activeTab = null;

    tabButtons.forEach((tab) => {
        const active = tab.dataset.tab === name;
        tab.classList.toggle('active', active);
        tab.setAttribute('aria-selected', String(active));
        tab.tabIndex = active ? 0 : -1;
        if (active) activeTab = tab;
    });

    tabPanels.forEach((panel) => {
        panel.classList.toggle('current', panel.dataset.tabContent === name);
    });

    if (activeTab) moveTabsBg(activeTab, animate);
}

tabButtons.forEach((tab) => {
    tab.addEventListener('click', () => setTab(tab.dataset.tab));

    tab.addEventListener('keydown', (e) => {
        const tabs = [...tabButtons];
        const i = tabs.indexOf(tab);

        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setTab(tab.dataset.tab);
        } else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
            e.preventDefault();
            const next = tabs[(i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length];
            setTab(next.dataset.tab);
            next.focus();
        }
    });
});

const initialPanel = document.querySelector('[data-tab-content].current') || tabPanels[0];
setTab(initialPanel.dataset.tabContent, false);

function refreshTabsBg() {
    const active = document.querySelector('[data-tab].active');
    if (active) moveTabsBg(active, false);
}

document.fonts.ready.then(refreshTabsBg);
window.addEventListener('load', refreshTabsBg);
window.addEventListener('resize', refreshTabsBg);

// --- Куки-модалка --- //
const cookieBanner = document.querySelector('.cookie-banner');
// const COOKIE_KEY = 'cookie-consent';

// function getConsent() {
//     try {
//         return localStorage.getItem(COOKIE_KEY);
//     } catch {
//         return null;
//     }
// }

// function saveConsent(value) {
//     try {
//         localStorage.setItem(COOKIE_KEY, value);
//     } catch {}
// }

function showCookieBanner() {
    cookieBanner.hidden = false;
    cookieBanner.offsetHeight;
    cookieBanner.classList.add('visible');
}

function hideCookieBanner() {
    cookieBanner.classList.remove('visible');
    setTimeout(() => {
        cookieBanner.hidden = true;
    }, 400);
}

cookieBanner.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-cookie]');
    if (!btn) return;

    // saveConsent(btn.dataset.cookie);
    hideCookieBanner();
});
setTimeout(showCookieBanner, 500);

// if (!getConsent()) {
//     setTimeout(showCookieBanner, 500);
// }

// --- Модалка --- //
const contactDialog = document.getElementById('contact-dialog');
const modalForm = contactDialog.querySelector('.modal-form');
const formMessage = contactDialog.querySelector('.form-message');
let lastFocusedElement = null;

function resetFormState() {
    if (!modalForm) return;

    modalForm.reset();

    modalForm.querySelectorAll('.invalid').forEach((el) => el.classList.remove('invalid'));
    modalForm.querySelectorAll('[aria-invalid]').forEach((el) => el.removeAttribute('aria-invalid'));

    if (formMessage) {
        formMessage.hidden = true;
        formMessage.textContent = '';
        formMessage.className = 'form-message';
    }
}

document.querySelectorAll('[data-action="open-modal"]').forEach((btn) => {
    btn.addEventListener('click', () => {
        lastFocusedElement = document.activeElement;
        resetFormState();
        const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;

        document.body.style.paddingRight = `${scrollbarWidth}px`;
        document.documentElement.classList.add('no-scroll');
        
        contactDialog.showModal();
        contactDialog.classList.add('visible');
    });
});

function closeModal() {
    contactDialog.classList.remove('visible');
    setTimeout(() => {
        contactDialog.close();
        document.documentElement.classList.remove('no-scroll');
        document.body.style.paddingRight = '';
        
        resetFormState();
        lastFocusedElement?.focus();
    }, 400);
}
contactDialog.querySelector('[data-action="close-modal"]')?.addEventListener('click', closeModal);

contactDialog.addEventListener('click', (e) => {
    if (e.target === contactDialog) closeModal();
});

contactDialog.addEventListener('cancel', (e) => {
    e.preventDefault();
    closeModal();
});

function showMessage(text, type) {
    if (!formMessage) return;
    formMessage.textContent = text;
    formMessage.className = `form-message ${type}`;
    formMessage.hidden = false;
}

function clearErrors() {
    modalForm.querySelectorAll('.invalid').forEach((el) => el.classList.remove('invalid'));
    modalForm.querySelectorAll('[aria-invalid]').forEach((el) => el.removeAttribute('aria-invalid'));
    if (formMessage) formMessage.hidden = true;
}

function validateEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

modalForm.addEventListener('submit', (e) => {
    e.preventDefault();
    clearErrors();

    const formData = new FormData(modalForm);
    const name = (formData.get('name') || '').trim();
    const email = (formData.get('email') || '').trim();
    const message = (formData.get('message') || '').trim();
    const consentCheckbox = modalForm.elements.consent;
    const hasConsent = consentCheckbox.checked;

    const errors = [];

    if (!name) {
        errors.push('Name is required');
        modalForm.elements.name.classList.add('invalid');
        modalForm.elements.name.setAttribute('aria-invalid', 'true');
    }
    if (!email) {
        errors.push('Email is required');
        modalForm.elements.email.classList.add('invalid');
        modalForm.elements.email.setAttribute('aria-invalid', 'true');
    } else if (!validateEmail(email)) {
        errors.push('Invalid email format');
        modalForm.elements.email.classList.add('invalid');
        modalForm.elements.email.setAttribute('aria-invalid', 'true');
    }
    if (!message) {
        errors.push('Message is required');
        modalForm.elements.message.classList.add('invalid');
        modalForm.elements.message.setAttribute('aria-invalid', 'true');
    }
    if (!hasConsent) {
        errors.push('You must agree to data processing');
        consentCheckbox.closest('.checkbox-label')?.classList.add('invalid');
        consentCheckbox.setAttribute('aria-invalid', 'true');
    }

    if (errors.length > 0) {
        showMessage(errors.join('; '), 'error');
        modalForm.querySelector('[aria-invalid="true"]')?.focus();
        return;
    }

    showMessage('Thank you! Your message has been sent successfully.', 'success');

    setTimeout(closeModal, 2000);
});
