/* Northlight — скрипты сайта */
(function () {
  'use strict';

  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Burger menu ---------- */
  var burger = document.getElementById('burger');
  var nav = document.getElementById('main-nav');

  function menuIsOpen() {
    return nav.classList.contains('is-open');
  }

  function openMenu() {
    nav.classList.add('is-open');
    burger.setAttribute('aria-expanded', 'true');
    burger.setAttribute('aria-label', 'Закрыть меню');
    var firstLink = nav.querySelector('a');
    if (firstLink) firstLink.focus();
  }

  function closeMenu(returnFocus) {
    nav.classList.remove('is-open');
    burger.setAttribute('aria-expanded', 'false');
    burger.setAttribute('aria-label', 'Открыть меню');
    if (returnFocus) burger.focus();
  }

  burger.addEventListener('click', function () {
    if (menuIsOpen()) closeMenu(false);
    else openMenu();
  });

  nav.addEventListener('click', function (e) {
    if (e.target.closest('a')) closeMenu(false);
  });

  // Клик вне меню и бургера закрывает меню
  document.addEventListener('click', function (e) {
    if (menuIsOpen() && !nav.contains(e.target) && !burger.contains(e.target)) {
      closeMenu(false);
    }
  });

  // При переходе на десктопную ширину (>960px) автоматически закрываем открытое меню,
  // чтобы inert и is-open не блокировали страницу
  var desktopQuery = window.matchMedia('(min-width: 961px)');
  function handleBreakpointChange(e) {
    if (e.matches && menuIsOpen()) closeMenu(false);
  }
  if (desktopQuery.addEventListener) {
    desktopQuery.addEventListener('change', handleBreakpointChange);
  } else if (desktopQuery.addListener) {
    desktopQuery.addListener(handleBreakpointChange);
  }

  document.addEventListener('keydown', function (e) {
    if (!menuIsOpen()) return;
    if (e.key === 'Escape') {
      closeMenu(true);
      return;
    }
    if (e.key === 'Tab') {
      // Цикличность внутри меню: пункты навигации и бургер (порядок как в DOM)
      var items = Array.prototype.slice.call(nav.querySelectorAll('a')).concat([burger]);
      var first = items[0];
      var last = items[items.length - 1];
      var active = document.activeElement;
      if (items.indexOf(active) === -1) {
        e.preventDefault();
        first.focus();
      } else if (e.shiftKey && active === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  /* ---------- Day tabs ---------- */
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.day-tab'));
  var panels = tabs.map(function (t) { return document.getElementById(t.getAttribute('aria-controls')); });

  function selectTab(index, focus) {
    tabs.forEach(function (tab, i) {
      var selected = i === index;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
      panels[i].hidden = !selected;
    });
    if (focus) tabs[index].focus();
  }

  tabs.forEach(function (tab, i) {
    tab.addEventListener('click', function () { selectTab(i, false); });
    tab.addEventListener('keydown', function (e) {
      var next = null;
      if (e.key === 'ArrowRight') next = (i + 1) % tabs.length;
      if (e.key === 'ArrowLeft') next = (i - 1 + tabs.length) % tabs.length;
      if (e.key === 'Home') next = 0;
      if (e.key === 'End') next = tabs.length - 1;
      if (next !== null) {
        e.preventDefault();
        selectTab(next, true);
      }
    });
  });

  /* ---------- FAQ accordion ---------- */
  document.querySelectorAll('.faq-question').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var expanded = btn.getAttribute('aria-expanded') === 'true';
      var answer = document.getElementById(btn.getAttribute('aria-controls'));
      btn.setAttribute('aria-expanded', String(!expanded));
      answer.hidden = expanded;
    });
  });

  /* ---------- Booking modal ---------- */
  var modal = document.getElementById('booking-modal');
  var modalClose = document.getElementById('modal-close');
  var formView = document.getElementById('modal-form-view');
  var successView = document.getElementById('modal-success-view');
  var form = document.getElementById('booking-form');
  var successClose = document.getElementById('success-close');
  var lastFocused = null;

  var routeSelect = document.getElementById('bf-route');
  var dateInput = document.getElementById('bf-date');
  var guestsInput = document.getElementById('bf-guests');
  var nameInput = document.getElementById('bf-name');
  var contactInput = document.getElementById('bf-contact');
  var totalEl = document.getElementById('booking-total');
  var successText = document.getElementById('success-text');

  // Минимальная дата — сегодня
  var today = new Date();
  var iso = today.getFullYear() + '-' +
    String(today.getMonth() + 1).padStart(2, '0') + '-' +
    String(today.getDate()).padStart(2, '0');
  dateInput.min = iso;

  function formatRub(value) {
    return value.toLocaleString('ru-RU') + ' ₽';
  }

  function selectedPrice() {
    var opt = routeSelect.options[routeSelect.selectedIndex];
    return opt && opt.dataset.price ? Number(opt.dataset.price) : 0;
  }

  // Строго целое число 1–8: «2.5», «8.9», «2e1», «08», «4.0», «9» — невалидны
  function guestsValue() {
    var raw = guestsInput.value.trim();
    if (!/^[1-8]$/.test(raw)) return null;
    return parseInt(raw, 10);
  }

  function updateTotal() {
    var price = selectedPrice();
    var guests = guestsValue();
    if (price > 0 && guests !== null) {
      totalEl.textContent = formatRub(price * guests);
    } else {
      totalEl.textContent = '—';
    }
  }

  function isValidContact(value) {
    var email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (email.test(value)) return true;
    // Телефон: только цифры и форматирование, минимум 10 и максимум 15 цифр
    if (!/^[+()\d\s-]+$/.test(value)) return false;
    var digits = value.replace(/\D/g, '');
    return digits.length >= 10 && digits.length <= 15;
  }

  var fields = [
    { input: routeSelect, errorId: 'err-route', validate: function () { return routeSelect.value !== ''; } },
    { input: dateInput, errorId: 'err-date', validate: function () { return dateInput.value !== '' && dateInput.value >= iso; } },
    { input: guestsInput, errorId: 'err-guests', validate: function () { return guestsValue() !== null; } },
    { input: nameInput, errorId: 'err-name', validate: function () { return nameInput.value.trim().length >= 2; } },
    { input: contactInput, errorId: 'err-contact', validate: function () { return isValidContact(contactInput.value.trim()); } }
  ];

  function setFieldError(field, show) {
    var errorEl = document.getElementById(field.errorId);
    errorEl.hidden = !show;
    field.input.setAttribute('aria-invalid', String(show));
    if (show) {
      field.input.setAttribute('aria-describedby', field.errorId);
    } else {
      field.input.removeAttribute('aria-describedby');
    }
  }

  function clearErrors() {
    fields.forEach(function (field) { setFieldError(field, false); });
  }

  // Ошибка снимается сразу, когда значение стало валидным;
  // для «Гостей» ошибка показывается сразу при невалидном непустом значении
  fields.forEach(function (field) {
    var handler = function () {
      var valid = field.validate();
      var wasInvalid = field.input.getAttribute('aria-invalid') === 'true';
      if (valid) {
        setFieldError(field, false);
      } else if (wasInvalid) {
        setFieldError(field, true);
      } else if (field.input === guestsInput && guestsInput.value.trim() !== '') {
        setFieldError(field, true);
      }
      updateTotal();
    };
    field.input.addEventListener('input', handler);
    field.input.addEventListener('change', handler);
  });

  function openModal(routeName) {
    lastFocused = document.activeElement;
    formView.hidden = false;
    successView.hidden = true;
    modal.hidden = false;
    document.body.style.overflow = 'hidden';

    if (routeName) {
      routeSelect.value = routeName;
    }
    updateTotal();
    routeSelect.focus();
  }

  function closeModal() {
    modal.hidden = true;
    document.body.style.overflow = '';
    form.reset();
    clearErrors();
    updateTotal();
    if (lastFocused && lastFocused.focus) lastFocused.focus();
  }

  document.querySelectorAll('.book-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      openModal(btn.dataset.route || '');
    });
  });

  modalClose.addEventListener('click', closeModal);
  successClose.addEventListener('click', closeModal);

  modal.addEventListener('click', function (e) {
    if (e.target === modal) closeModal();
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !modal.hidden) closeModal();
    // Удержка фокуса внутри модалки
    if (e.key === 'Tab' && !modal.hidden) {
      var focusable = modal.querySelectorAll('button, input, select, [href]');
      var visible = Array.prototype.filter.call(focusable, function (el) {
        return el.offsetParent !== null;
      });
      if (!visible.length) return;
      var first = visible[0];
      var last = visible[visible.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();

    var valid = true;
    var firstInvalid = null;

    fields.forEach(function (field) {
      var ok = field.validate();
      setFieldError(field, !ok);
      if (!ok) {
        valid = false;
        firstInvalid = firstInvalid || field.input;
      }
    });

    if (!valid) {
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    var name = nameInput.value.trim();
    var route = routeSelect.value;
    successText.textContent = name + ', ваша заявка на «' + route + '» выглядит отлично. Но это демо-проект портфолио: данные никуда не отправлялись, и бронирования не произошло.';
    formView.hidden = true;
    successView.hidden = false;
    successClose.focus();
  });

  /* ---------- Reveal on scroll ---------- */
  if (!reducedMotion && 'IntersectionObserver' in window) {
    var revealTargets = document.querySelectorAll('.section-head, .route-card, .day-panel, .gallery-item, .manifest-grid, .booking-cta .container > *, .faq-item');
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });

    revealTargets.forEach(function (el) {
      el.classList.add('reveal');
      observer.observe(el);
    });
  }

  /* ---------- Aurora canvas ---------- */
  var canvas = document.getElementById('aurora-canvas');
  if (canvas) {
    var ctx = canvas.getContext('2d');

    function resize() {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    // Полосы сияния: плавно движущиеся вертикальные градиентные ленты
    var ribbons = [
      { x: 0.25, width: 0.16, hue: [125, 255, 196], speed: 0.00006, phase: 0 },
      { x: 0.5, width: 0.22, hue: [47, 214, 160], speed: 0.00004, phase: 2 },
      { x: 0.72, width: 0.14, hue: [125, 255, 196], speed: 0.00008, phase: 4 },
      { x: 0.88, width: 0.1, hue: [90, 200, 255], speed: 0.00005, phase: 1 }
    ];

    function drawRibbon(r, time) {
      var w = canvas.width;
      var h = canvas.height;
      var cx = (r.x + Math.sin(time * r.speed * 1000 + r.phase) * 0.06) * w;
      var rw = r.width * w;
      var grad = ctx.createLinearGradient(cx - rw / 2, 0, cx + rw / 2, 0);
      var c = r.hue;
      grad.addColorStop(0, 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',0)');
      grad.addColorStop(0.5, 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',0.22)');
      grad.addColorStop(1, 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',0)');
      ctx.fillStyle = grad;

      ctx.beginPath();
      var topY = h * 0.02;
      var bottomY = h * 0.62;
      ctx.moveTo(cx - rw / 2, topY);
      for (var y = topY; y <= bottomY; y += 12) {
        var wave = Math.sin(y * 0.012 + time * 0.0004 + r.phase) * w * 0.02;
        ctx.lineTo(cx - rw / 2 + wave, y);
      }
      for (var y2 = bottomY; y2 >= topY; y2 -= 12) {
        var wave2 = Math.sin(y2 * 0.012 + time * 0.0004 + r.phase) * w * 0.02;
        ctx.lineTo(cx + rw / 2 + wave2, y2);
      }
      ctx.closePath();
      ctx.fill();
    }

    function frame(time) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ribbons.forEach(function (r) { drawRibbon(r, time); });
      requestAnimationFrame(frame);
    }

    if (reducedMotion) {
      // Статичный кадр без анимации
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ribbons.forEach(function (r) { drawRibbon(r, 0); });
    } else {
      requestAnimationFrame(frame);
    }
  }
})();
