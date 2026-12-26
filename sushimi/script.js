const header = document.querySelector('[data-header]');
const navCheckbox = document.querySelector('#nav-checkbox');
const nav = document.querySelector('.site-nav');

function updateHeader() {
  if (header) {
    header.classList.toggle('is-scrolled', window.scrollY > 24);
  }
}

function closeNav() {
  if (!navCheckbox || !nav) {
    return;
  }

  navCheckbox.checked = false;
  navCheckbox.setAttribute('aria-expanded', 'false');
  navCheckbox.setAttribute('aria-label', 'Открыть меню');
  nav.classList.remove('is-open');
  if (header) {
    header.classList.remove('nav-visible');
  }
  document.body.classList.remove('nav-open');
}

if (navCheckbox && nav) {
  navCheckbox.addEventListener('change', () => {
    const isOpen = navCheckbox.checked;

    nav.classList.toggle('is-open', isOpen);
    if (header) {
      header.classList.toggle('nav-visible', isOpen);
    }
    document.body.classList.toggle('nav-open', isOpen);
    navCheckbox.setAttribute('aria-expanded', String(isOpen));
    navCheckbox.setAttribute('aria-label', isOpen ? 'Закрыть меню' : 'Открыть меню');
  });

  nav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', closeNav);
  });
}

window.addEventListener('scroll', updateHeader, { passive: true });
window.addEventListener('resize', () => {
  if (window.innerWidth > 720) {
    closeNav();
  }
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    closeNav();
  }
});
updateHeader();

const filterButtons = document.querySelectorAll('.filter');
const dishCards = document.querySelectorAll('.dish-card');

filterButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const filter = button.dataset.filter;

    filterButtons.forEach((item) => {
      const isActive = item === button;
      item.classList.toggle('is-active', isActive);
      item.setAttribute('aria-pressed', String(isActive));
    });

    dishCards.forEach((card) => {
      card.hidden = filter !== 'all' && card.dataset.category !== filter;
      if (!card.hidden) {
        card.classList.add('is-visible');
      }
    });
  });
});

const galleryItems = document.querySelectorAll('.gallery-item');
const lightbox = document.querySelector('#lightbox');

if (lightbox) {
  const lightboxImage = lightbox.querySelector('img');
  const lightboxClose = lightbox.querySelector('.lightbox-close');

  galleryItems.forEach((item) => {
    item.addEventListener('click', () => {
      const image = item.querySelector('img');
      if (!lightboxImage || !image) {
        return;
      }

      lightboxImage.src = item.dataset.full;
      lightboxImage.alt = image.alt;
      if (typeof lightbox.showModal === 'function') {
        lightbox.showModal();
      } else {
        lightbox.setAttribute('open', '');
      }
    });
  });

  if (lightboxClose) {
    lightboxClose.addEventListener('click', () => {
      if (typeof lightbox.close === 'function') {
        lightbox.close();
      } else {
        lightbox.removeAttribute('open');
      }
    });
  }

  lightbox.addEventListener('click', (event) => {
    if (event.target === lightbox) {
      if (typeof lightbox.close === 'function') {
        lightbox.close();
      } else {
        lightbox.removeAttribute('open');
      }
    }
  });
}

function formatRussianPhone(value) {
  let digits = value.replace(/\D/g, '');

  if (!digits) {
    return '';
  }

  if (digits.startsWith('8')) {
    digits = `7${digits.slice(1)}`;
  } else if (!digits.startsWith('7')) {
    digits = `7${digits}`;
  }

  digits = digits.slice(0, 11);
  const number = digits.slice(1);
  let formatted = '+7';

  if (number.length > 0) {
    formatted += ` ${number.slice(0, 3)}`;
  }
  if (number.length > 3) {
    formatted += ` ${number.slice(3, 6)}`;
  }
  if (number.length > 6) {
    formatted += ` ${number.slice(6, 8)}`;
  }
  if (number.length > 8) {
    formatted += `-${number.slice(8, 10)}`;
  }

  return formatted;
}

const phoneInput = document.querySelector('input[name="phone"]');
if (phoneInput) {
  phoneInput.addEventListener('input', () => {
    phoneInput.value = formatRussianPhone(phoneInput.value);
  });
}

const bookingForm = document.querySelector('#booking-form');
const formStatus = document.querySelector('#form-status');

if (bookingForm && formStatus) {
  bookingForm.addEventListener('submit', (event) => {
    event.preventDefault();

    if (!bookingForm.checkValidity()) {
      bookingForm.reportValidity();
      formStatus.textContent = 'Заполните все поля заявки.';
      return;
    }

    formStatus.textContent = 'Готово. Это демо, данные не были отправлены.';
    bookingForm.reset();
  });
}

const year = document.querySelector('[data-year]');
if (year) {
  year.textContent = new Date().getFullYear();
}

function setupRevealAnimations() {
  const elements = document.querySelectorAll('.section-heading, .dish-card, .about-media, .about-copy, .gallery-item, .booking-wrap, .footer-grid > div');
  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (reducedMotion || !('IntersectionObserver' in window) || elements.length === 0) {
    return;
  }

  try {
    elements.forEach((element) => element.classList.add('reveal'));
    document.documentElement.classList.add('reveal-ready');

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    elements.forEach((element) => observer.observe(element));
  } catch (error) {
    document.documentElement.classList.remove('reveal-ready');
    elements.forEach((element) => element.classList.remove('reveal', 'is-visible'));
  }
}

setupRevealAnimations();
