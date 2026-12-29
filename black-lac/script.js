(() => {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const scrollBehavior = reduceMotion ? 'auto' : 'smooth';

  let bookingPrefill = null;

  /* Шапка и навигация */
  const header = $('#siteHeader');
  const menuToggle = $('#menuToggle');
  const mobileNav = $('#mobileNav');
  const navLinks = $$('.site-nav a[href^="#"], .mobile-nav a[href^="#"]');
  const spySections = [
    ['services', '#services'],
    ['calculator', '#calculator'],
    ['works', '#works'],
    ['reviews', '#reviews'],
    ['contacts', '#booking'],
  ];
  let ticking = false;

  function updateOnScroll() {
    const menuOpen = mobileNav ? !mobileNav.hidden : false;
    if (header) {
      header.classList.toggle('is-scrolled', window.scrollY > 24 || menuOpen);
    }

    const probe = window.scrollY + 180;
    let activeId = '';
    spySections.forEach(([id, selector]) => {
      const el = $(selector);
      if (!el) return;
      const top = el.getBoundingClientRect().top + window.scrollY;
      if (top <= probe) activeId = id;
    });

    navLinks.forEach((link) => {
      const isActive = link.getAttribute('href') === `#${activeId}`;
      link.classList.toggle('is-active', isActive);
      if (isActive) {
        link.setAttribute('aria-current', 'location');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  function requestScrollUpdate() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(() => {
      updateOnScroll();
      ticking = false;
    });
  }

  window.addEventListener('scroll', requestScrollUpdate, { passive: true });
  window.addEventListener('resize', requestScrollUpdate);
  updateOnScroll();

  function setMenu(open) {
    if (!menuToggle || !mobileNav) return;
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    mobileNav.hidden = !open;
    if (header) {
      header.classList.toggle('menu-open', open);
      if (open) header.classList.add('is-scrolled');
    }
    if (!open) updateOnScroll();
  }

  if (menuToggle && mobileNav) {
    menuToggle.addEventListener('click', () => setMenu(mobileNav.hidden));

    $$('a', mobileNav).forEach((link) => {
      link.addEventListener('click', () => setMenu(false));
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !mobileNav.hidden) {
        setMenu(false);
        menuToggle.focus();
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 1024 && !mobileNav.hidden) setMenu(false);
    });

    document.addEventListener('click', (event) => {
      if (!mobileNav.hidden && header && !header.contains(event.target)) setMenu(false);
    });
  }

  /* Появление блоков при прокрутке */
  const revealEls = $$('.reveal');

  $$('[data-stagger]').forEach((group) => {
    Array.from(group.children)
      .filter((el) => el.classList.contains('reveal'))
      .forEach((el, index) => {
        el.style.transitionDelay = `${Math.min(index * 70, 350)}ms`;
      });
  });

  if (revealEls.length) {
    if (!reduceMotion && 'IntersectionObserver' in window) {
      const revealObserver = new IntersectionObserver(
        (entries, observer) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12, rootMargin: '0px 0px -36px 0px' }
      );
      revealEls.forEach((el) => revealObserver.observe(el));
    } else {
      revealEls.forEach((el) => el.classList.add('is-visible'));
    }
  }

  /* Просмотр фотографий */
  const lightbox = $('#lightbox');
  const lightboxImage = $('#lightboxImage');
  const lightboxCaption = $('#lightboxCaption');

  if (lightbox && lightboxImage && lightboxCaption && typeof lightbox.showModal === 'function') {
    $$('.work-open').forEach((button) => {
      button.addEventListener('click', () => {
        lightboxImage.src = button.dataset.full || '';
        lightboxImage.alt = button.dataset.alt || '';
        lightboxCaption.textContent = button.dataset.title || '';
        lightbox.showModal();
        document.body.classList.add('modal-open');
      });
    });

    const closeLightbox = $('#lightboxClose');
    if (closeLightbox) {
      closeLightbox.addEventListener('click', () => lightbox.close());
    }

    lightbox.addEventListener('click', (event) => {
      if (event.target === lightbox) lightbox.close();
    });

    lightbox.addEventListener('close', () => {
      document.body.classList.remove('modal-open');
      lightboxImage.removeAttribute('src');
    });
  }

  /* Общие элементы формы записи */
  const form = $('#bookingForm');
  const bookingSuccess = $('#bookingSuccess');
  const prefillBox = $('#calcPrefill');
  const prefillText = $('#calcPrefillText');
  const clearPrefillBtn = $('#clearPrefill');

  /* Калькулятор */
  const SERVICES = {
    complex: { name: 'Комплексная мойка', prices: { sedan: 3500, crossover: 4000, suv: 4600 }, minutes: 90 },
    express: { name: 'Экспресс-мойка', prices: { sedan: 1200, crossover: 1400, suv: 1600 }, minutes: 25 },
    interior: { name: 'Химчистка салона', prices: { sedan: 7900, crossover: 8900, suv: 9900 }, minutes: 210 },
    polish: { name: 'Полировка кузова', prices: { sedan: 9500, crossover: 10900, suv: 12500 }, minutes: 270 },
    ceramic: { name: 'Керамическое покрытие', prices: { sedan: 24900, crossover: 27900, suv: 31900 }, minutes: null },
    tinting: { name: 'Тонировка стёкол', prices: { sedan: 6500, crossover: 7000, suv: 7500 }, minutes: 90 },
    predsale: { name: 'Предпродажная подготовка', prices: { sedan: 5900, crossover: 6900, suv: 7900 }, minutes: 150 },
  };
  const BODY_NAMES = { sedan: 'Седан', crossover: 'Кроссовер', suv: 'Внедорожник' };

  const money = (value) => `${Number(value).toLocaleString('ru-RU')} ₽`;

  function pluralize(count, forms) {
    const n10 = count % 10;
    const n100 = count % 100;
    if (n10 === 1 && n100 !== 11) return forms[0];
    if (n10 >= 2 && n10 <= 4 && (n100 < 12 || n100 > 14)) return forms[1];
    return forms[2];
  }

  function formatDuration(ids) {
    if (!ids.length) return '—';
    if (ids.includes('ceramic')) return '1–2 дня';
    const total = ids.reduce((sum, id) => sum + (SERVICES[id].minutes || 0), 0);
    if (total < 60) return `около ${total} мин`;
    const hours = Math.ceil(total / 30) / 2;
    if (hours >= 10) return '1–2 дня';
    return `≈ ${String(hours).replace('.', ',')} ч`;
  }

  function clearFieldError(field) {
    if (!field) return;
    const wrap = field.closest('.field');
    const error = document.getElementById(`${field.id}Error`);
    if (wrap) wrap.classList.remove('has-error');
    if (error) error.textContent = '';
    field.removeAttribute('aria-invalid');
  }

  const calculator = $('#calculatorApp');

  if (calculator) {
    const checkboxes = $$('input[name="calcService"]', calculator);
    const bodyRadios = $$('input[name="calcBody"]', calculator);
    const totalEl = $('#calcTotal');
    const countEl = $('#calcCount');
    const listEl = $('#calcSummaryList');
    const durationEl = $('#calcDuration');
    const bookBtn = $('#calcBook');
    const resetBtn = $('#calcReset');

    const getBody = () => (bodyRadios.find((radio) => radio.checked) || bodyRadios[0]).value;
    const getSelected = () => checkboxes.filter((cb) => cb.checked).map((cb) => cb.value);

    function updateCalculator() {
      const body = getBody();

      checkboxes.forEach((cb) => {
        const data = SERVICES[cb.value];
        if (!data) return;
        const priceEl = cb.closest('.calc-service')?.querySelector('.calc-service-price');
        if (priceEl) priceEl.textContent = money(data.prices[body]);
      });

      const selected = getSelected();
      const total = selected.reduce((sum, id) => sum + SERVICES[id].prices[body], 0);

      if (totalEl) totalEl.textContent = money(total);

      if (countEl) {
        countEl.textContent = selected.length
          ? `${selected.length} ${pluralize(selected.length, ['услуга', 'услуги', 'услуг'])} · ${BODY_NAMES[body]}`
          : `Услуги не выбраны · ${BODY_NAMES[body]}`;
      }

      if (listEl) {
        listEl.innerHTML = '';
        if (!selected.length) {
          const empty = document.createElement('li');
          empty.className = 'summary-empty';
          empty.textContent = 'Отметьте одну или несколько услуг слева';
          listEl.append(empty);
        } else {
          selected.forEach((id) => {
            const item = document.createElement('li');
            const name = document.createElement('span');
            name.textContent = SERVICES[id].name;
            const price = document.createElement('span');
            price.textContent = money(SERVICES[id].prices[body]);
            item.append(name, price);
            listEl.append(item);
          });
        }
      }

      if (durationEl) durationEl.textContent = formatDuration(selected);
      if (bookBtn) bookBtn.disabled = selected.length === 0;
    }

    checkboxes.forEach((cb) => cb.addEventListener('change', updateCalculator));
    bodyRadios.forEach((radio) => radio.addEventListener('change', updateCalculator));

    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        checkboxes.forEach((cb) => {
          cb.checked = cb.value === 'complex';
        });
        bodyRadios.forEach((radio) => {
          radio.checked = radio.value === 'sedan';
        });
        updateCalculator();
      });
    }

    if (bookBtn) {
      bookBtn.addEventListener('click', () => {
        const selected = getSelected();
        if (!selected.length) return;

        const body = getBody();
        const total = selected.reduce((sum, id) => sum + SERVICES[id].prices[body], 0);

        if (bookingSuccess && !bookingSuccess.hidden) restoreBookingForm();

        const bodyField = $('#body');
        if (bodyField) bodyField.value = body;

        const serviceField = $('#service');
        if (serviceField) {
          serviceField.value = selected.length === 1 ? selected[0] : 'consult';
          clearFieldError(serviceField);
        }

        bookingPrefill = {
          text: `${selected.map((id) => SERVICES[id].name).join(' + ')} · ${money(total)} · ${BODY_NAMES[body]}`,
        };

        if (prefillBox && prefillText) {
          prefillBox.hidden = false;
          prefillText.textContent = bookingPrefill.text;
        }

        const bookingSection = $('#booking');
        if (bookingSection) {
          bookingSection.scrollIntoView({ behavior: scrollBehavior, block: 'start' });
        }

        const nameField = $('#name');
        if (nameField) {
          window.setTimeout(() => nameField.focus({ preventScroll: true }), reduceMotion ? 0 : 650);
        }
      });
    }

    updateCalculator();
  }

  if (clearPrefillBtn) {
    clearPrefillBtn.addEventListener('click', () => {
      bookingPrefill = null;
      if (prefillBox) prefillBox.hidden = true;
      if (prefillText) prefillText.textContent = '';
    });
  }

  /* Форма записи */
  function restoreBookingForm() {
    if (!form) return;
    form.reset();
    ['name', 'phone', 'car', 'service', 'date', 'time'].forEach((name) => {
      const field = form.elements[name];
      if (field) clearFieldError(field);
    });
    if (bookingSuccess) bookingSuccess.hidden = true;
    form.hidden = false;
  }

  function dropBookingPrefill() {
    bookingPrefill = null;
    if (prefillBox) prefillBox.hidden = true;
    if (prefillText) prefillText.textContent = '';
  }

  if (form) {
    const pad = (value) => String(value).padStart(2, '0');
    const toISODate = (date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

    const successText = $('#successText');
    const successDetails = $('#successDetails');
    const resetBtn = $('#resetBooking');
    const phoneInput = form.elements.phone;
    const serviceSelect = form.elements.service;
    const bodySelect = form.elements.body;
    const dateInput = form.elements.date;
    const timeInput = form.elements.time;

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const maxDate = new Date(today);
    maxDate.setDate(maxDate.getDate() + 60);
    const todayIso = toISODate(today);
    const maxIso = toISODate(maxDate);

    dateInput.min = todayIso;
    dateInput.max = maxIso;

    // Слоты каждые полчаса с 09:00 до 20:00
    for (let minutes = 9 * 60; minutes <= 20 * 60; minutes += 30) {
      const value = `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`;
      const option = document.createElement('option');
      option.value = value;
      option.textContent = value;
      timeInput.append(option);
    }

    function maskPhone(raw) {
      let digits = String(raw).replace(/\D/g, '');
      if (!digits) return '';
      if (digits[0] === '8') digits = `7${digits.slice(1)}`;
      if (digits[0] !== '7') digits = `7${digits}`;
      digits = digits.slice(0, 11);

      let result = '+7';
      if (digits.length > 1) result += ` (${digits.slice(1, 4)}`;
      if (digits.length >= 5) result += `) ${digits.slice(4, 7)}`;
      if (digits.length >= 8) result += `-${digits.slice(7, 9)}`;
      if (digits.length >= 10) result += `-${digits.slice(9, 11)}`;
      return result;
    }

    const validators = {
      name: (value) => (value.trim().length >= 2 ? '' : 'Введите имя: хотя бы две буквы.'),
      phone: (value) =>
        value.replace(/\D/g, '').length === 11 ? '' : 'Укажите телефон полностью, например +7 (999) 123-45-67.',
      car: (value) => (value.trim().length >= 2 ? '' : 'Напишите марку и модель автомобиля.'),
      service: (value) => (value ? '' : 'Выберите услугу из списка.'),
      date: (value) => {
        if (!value) return 'Выберите удобную дату.';
        if (value < todayIso) return 'Эта дата уже прошла. Выберите другую.';
        if (value > maxIso) return 'Запись открыта на 60 дней вперёд.';
        return '';
      },
      time: (value) => {
        if (!value) return 'Выберите удобное время.';
        if (dateInput.value === todayIso) {
          const [hours, minutes] = value.split(':').map(Number);
          const slot = new Date();
          slot.setHours(hours, minutes, 0, 0);
          if (slot <= new Date()) return 'Это время уже прошло. Выберите более позднее.';
        }
        return '';
      },
    };

    function setFieldError(field, message) {
      const wrap = field.closest('.field');
      const error = document.getElementById(`${field.id}Error`);
      if (wrap) wrap.classList.toggle('has-error', Boolean(message));
      if (error) error.textContent = message;
      if (message) {
        field.setAttribute('aria-invalid', 'true');
      } else {
        field.removeAttribute('aria-invalid');
      }
    }

    function validateField(field) {
      const validator = validators[field.name];
      if (!validator) return true;
      const message = validator(field.value);
      setFieldError(field, message);
      return !message;
    }

    // Маска телефона
    phoneInput.addEventListener('keydown', (event) => {
      if (event.key !== 'Backspace' || event.selectionStart !== event.selectionEnd) return;
      if (phoneInput.selectionStart !== phoneInput.value.length) return;
      if (/\d$/.test(phoneInput.value)) return;

      event.preventDefault();
      const digits = phoneInput.value.replace(/\D/g, '');
      phoneInput.value = digits.length > 1 ? maskPhone(digits.slice(0, -1)) : '';
      phoneInput.dispatchEvent(new Event('input', { bubbles: true }));
    });

    phoneInput.addEventListener('input', () => {
      phoneInput.value = maskPhone(phoneInput.value);
      if (phoneInput.closest('.field')?.classList.contains('has-error')) validateField(phoneInput);
    });

    // Проверка полей
    ['name', 'phone', 'car'].forEach((name) => {
      const field = form.elements[name];
      field.addEventListener('blur', () => validateField(field));
      field.addEventListener('input', () => {
        if (field.closest('.field')?.classList.contains('has-error')) validateField(field);
      });
    });

    serviceSelect.addEventListener('change', () => {
      if (bookingPrefill) dropBookingPrefill();
      if (serviceSelect.value) {
        validateField(serviceSelect);
      } else {
        clearFieldError(serviceSelect);
      }
    });

    bodySelect.addEventListener('change', () => {
      if (bookingPrefill) dropBookingPrefill();
    });

    dateInput.addEventListener('change', () => {
      if (dateInput.value || dateInput.closest('.field')?.classList.contains('has-error')) {
        validateField(dateInput);
      }
      if (timeInput.value) validateField(timeInput);
    });

    timeInput.addEventListener('change', () => {
      if (timeInput.value) {
        validateField(timeInput);
      } else {
        clearFieldError(timeInput);
      }
    });

    if (clearPrefillBtn) {
      clearPrefillBtn.addEventListener('click', dropBookingPrefill);
    }

    // Отправка (демо-режим)
    form.addEventListener('submit', (event) => {
      event.preventDefault();

      const order = ['name', 'phone', 'car', 'service', 'date', 'time'];
      let firstInvalid = null;
      order.forEach((name) => {
        const field = form.elements[name];
        const valid = validateField(field);
        if (!valid && !firstInvalid) firstInvalid = field;
      });

      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }

      if (!bookingSuccess || !successDetails || !successText) return;

      phoneInput.value = maskPhone(phoneInput.value);

      const name = form.elements.name.value.trim();
      const bodyKey = bodySelect.value;
      const bodyLabel = BODY_NAMES[bodyKey] || BODY_NAMES.sedan;
      const serviceLabel = serviceSelect.options[serviceSelect.selectedIndex]?.textContent || '';
      const dateObj = new Date(`${dateInput.value}T00:00:00`);
      const dateLabel = new Intl.DateTimeFormat('ru-RU', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }).format(dateObj);
      const timeLabel = timeInput.value;
      const comment = form.elements.comment.value.trim();

      const rows = [
        ['Имя', name],
        ['Телефон', phoneInput.value],
        ['Автомобиль', `${form.elements.car.value.trim()} · ${bodyLabel}`],
        ['Услуга', serviceLabel],
      ];
      if (bookingPrefill) rows.push(['Расчёт', bookingPrefill.text]);
      rows.push(['Когда', `${dateLabel}, ${timeLabel}`]);
      if (comment) rows.push(['Комментарий', comment]);

      successDetails.innerHTML = '';
      rows.forEach(([term, value]) => {
        const row = document.createElement('div');
        const dt = document.createElement('dt');
        dt.textContent = term;
        const dd = document.createElement('dd');
        dd.textContent = value;
        row.append(dt, dd);
        successDetails.append(row);
      });

      successText.textContent = `${name}, в реальном проекте заявка уже ушла бы администратору. Вот что мы бы увидели:`;
      form.hidden = true;
      bookingSuccess.hidden = false;
      bookingSuccess.focus({ preventScroll: true });
      bookingSuccess.scrollIntoView({ behavior: scrollBehavior, block: 'center' });
    });

    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        restoreBookingForm();
        dropBookingPrefill();
        form.elements.name.focus();
      });
    }
  }
})();
