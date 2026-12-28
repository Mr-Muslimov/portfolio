(() => {
  'use strict';

  const PRODUCTS = [
    {
      id: 'utro', name: 'Кружка «Утро»', category: 'mugs', categoryLabel: 'Кружки', price: 1690,
      spec: '420 мл · 9 × 9 см',
      desc: 'Песочная глазурь, терракотовая кайма и солнце, нарисованное кистью.',
      badge: { type: 'hit', label: 'Хит' }, image: 'assets/images/mug-utro.svg', tone: '#eadcc7', order: 1, isNew: false
    },
    {
      id: 'vecher', name: 'Кружка «Тихий вечер»', category: 'mugs', categoryLabel: 'Кружки', price: 1890,
      spec: '380 мл · 9 × 8,5 см',
      desc: 'Глубокий кобальт, светлая кайма и волна ручной росписи.',
      badge: { type: 'new', label: 'Новинка' }, image: 'assets/images/mug-vecher.svg', tone: '#dbe0d7', order: 2, isNew: true
    },
    {
      id: 'kakao', name: 'Чашка «Какао»', category: 'cups', categoryLabel: 'Чашки', price: 1290,
      spec: '220 мл · 8 × 7 см',
      desc: 'Тёплая терракота на блюдце: для какао, кофе и неспешных разговоров.',
      badge: null, image: 'assets/images/cup-kakao.svg', tone: '#f0d7c5', order: 3, isNew: false
    },
    {
      id: 'sneg', name: 'Чашка «Первый снег»', category: 'cups', categoryLabel: 'Чашки', price: 1590,
      spec: '260 мл · 8,5 × 7,5 см',
      desc: 'Молочная глазурь с крапинками, кобальтовая кайма и зимний узор.',
      badge: { type: 'new', label: 'Новинка' }, image: 'assets/images/cup-sneg.svg', tone: '#dce2e5', order: 4, isNew: true
    },
    {
      id: 'krug', name: 'Тарелка «Круг»', category: 'plates', categoryLabel: 'Тарелки', price: 2450,
      spec: '27 см · d 27 × 3 см',
      desc: 'Оливковая середина и терракотовое кольцо: для большого обеда.',
      badge: { type: 'hit', label: 'Хит' }, image: 'assets/images/plate-krug.svg', tone: '#e3e8d9', order: 5, isNew: false
    },
    {
      id: 'pole', name: 'Тарелка «Поле»', category: 'plates', categoryLabel: 'Тарелки', price: 1790,
      spec: '22 см · d 22 × 2,5 см',
      desc: 'Кобальтовый ободок и кремовая роспись, похожая на травы за окном.',
      badge: null, image: 'assets/images/plate-pole.svg', tone: '#eadcc7', order: 6, isNew: false
    },
    {
      id: 'sosud', name: 'Ваза «Сосуд»', category: 'vases', categoryLabel: 'Вазы', price: 4900,
      spec: '28 см · 19 × 28 см',
      desc: 'Высокая скульптурная ваза с ручками и резным узором. Последняя из партии.',
      badge: { type: 'last', label: 'Последний экземпляр' }, image: 'assets/images/vase-sosud.svg', tone: '#f0d7c5', order: 7, isNew: false
    },
    {
      id: 'na-dvoih', name: 'Набор «На двоих»', category: 'sets', categoryLabel: 'Наборы', price: 4200,
      spec: '2 × 320 мл + блюдо 15 см',
      desc: 'Две кружки, песочная и кобальтовая, и небольшое блюдо для сладкого.',
      badge: { type: 'new', label: 'Новинка' }, image: 'assets/images/set-na-dvoih.svg', tone: '#dbe0d7', order: 8, isNew: true
    }
  ];

  const CART_KEY = 'teply-krug-cart-v1';
  const MAX_QTY = 9;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const numberFormat = new Intl.NumberFormat('ru-RU');

  const state = {
    category: 'all',
    price: 'all',
    sort: 'popular',
    cart: new Map(),
    view: 'cart'
  };

  const $ = (id) => document.getElementById(id);
  const siteHeader = $('siteHeader');
  const main = $('main');
  const siteFooter = $('contacts');
  const productGrid = $('productGrid');
  const catalogEmpty = $('catalogEmpty');
  const resultsCount = $('resultsCount');
  const resetFilters = $('resetFilters');
  const categoryFilters = $('categoryFilters');
  const priceFilter = $('priceFilter');
  const sortFilter = $('sortFilter');
  const cartOpenBtn = $('cartOpen');
  const cartCount = $('cartCount');
  const cartBackdrop = $('cartBackdrop');
  const cartDrawer = $('cartDrawer');
  const cartCloseBtn = $('cartClose');
  const cartView = $('cartView');
  const cartEmpty = $('cartEmpty');
  const cartFilled = $('cartFilled');
  const cartItems = $('cartItems');
  const checkoutView = $('checkoutView');
  const orderSuccess = $('orderSuccess');
  const cartFooter = $('cartFooter');
  const cartTotal = $('cartTotal');
  const cartHeadCount = $('cartHeadCount');
  const checkoutTotal = $('checkoutTotal');
  const cartSummaryCount = $('cartSummaryCount');
  const toCheckout = $('toCheckout');
  const clearCartBtn = $('clearCart');
  const checkoutForm = $('checkoutForm');
  const checkoutName = $('checkoutName');
  const checkoutContact = $('checkoutContact');
  const checkoutComment = $('checkoutComment');
  const checkoutNameError = $('checkoutNameError');
  const checkoutContactError = $('checkoutContactError');
  const bookingBackdrop = $('bookingBackdrop');
  const bookingModal = $('bookingModal');
  const bookingCloseBtn = $('bookingClose');
  const bookingFormWrap = $('bookingFormWrap');
  const bookingSuccess = $('bookingSuccess');
  const bookingForm = $('bookingForm');
  const bookingFormat = $('bookingFormat');
  const bookingName = $('bookingName');
  const bookingContact = $('bookingContact');
  const bookingComment = $('bookingComment');
  const bookingNameError = $('bookingNameError');
  const bookingContactError = $('bookingContactError');
  const bookingNumber = $('bookingNumber');
  const bookingSuccessText = $('bookingSuccessText');
  const bookingSuccessTitle = $('bookingSuccessTitle');
  const burger = $('burger');
  const mobileMenu = $('mobileMenu');
  const toast = $('toast');
  const toastText = $('toastText');
  const toastCart = $('toastCart');
  const srAnnouncer = $('srAnnouncer');

  const BOOKING_FORMATS = {
    first: 'Первое касание',
    course: 'Круг за кругом',
    gift: 'Подарочный сертификат'
  };

  let cartOpenState = false;
  let bookingOpenState = false;
  let menuOpenState = false;
  let lastFocusBeforeCart = null;
  let lastFocusBeforeBooking = null;
  let lastFocusBeforeMenu = null;
  let cartCloseTimer = null;
  let bookingCloseTimer = null;
  let toastTimer = null;
  let announceTimer = null;
  let revealObserver = null;

  /* ---------- Утилиты ---------- */

  function formatPrice(value) {
    return numberFormat.format(value) + '\u00A0₽';
  }

  function plural(count, forms) {
    const n10 = count % 10;
    const n100 = count % 100;
    if (n10 === 1 && n100 !== 11) return forms[0];
    if (n10 >= 2 && n10 <= 4 && (n100 < 12 || n100 > 14)) return forms[1];
    return forms[2];
  }

  function productById(id) {
    return PRODUCTS.find((product) => product.id === id) || null;
  }

  function announce(message) {
    window.clearTimeout(announceTimer);
    srAnnouncer.textContent = '';
    announceTimer = window.setTimeout(() => { srAnnouncer.textContent = message; }, 40);
  }

  function makeDemoNumber(prefix) {
    const now = new Date();
    const day = String(now.getDate()).padStart(2, '0');
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const random = String(Math.floor(1000 + Math.random() * 9000));
    return `${prefix}-ДЕМО-${day}${month}-${random}`;
  }

  /* ---------- Появление блоков ---------- */

  function initReveals() {
    const elements = Array.from(document.querySelectorAll('.reveal:not(.is-visible)'));
    if (!elements.length) return;
    if (!('IntersectionObserver' in window) || reducedMotion.matches) {
      elements.forEach((element) => element.classList.add('is-visible'));
      return;
    }
    if (!revealObserver) {
      revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        });
      }, { threshold: 0.1, rootMargin: '0px 0px -5% 0px' });
    }
    elements.forEach((element) => revealObserver.observe(element));
  }

  /* ---------- Каталог ---------- */

  function productCardHTML(product, index) {
    const badge = product.badge
      ? `<span class="badge badge--${product.badge.type}">${product.badge.label}</span>`
      : '';
    return `
      <article class="product-card reveal" style="--tone:${product.tone};--delay:${Math.min(index, 5) * 55}ms" data-id="${product.id}">
        <div class="product-card__media">
          ${badge}
          <span class="product-card__no" aria-hidden="true">${String(index + 1).padStart(2, '0')}</span>
          <img src="${product.image}" width="420" height="440" loading="lazy" decoding="async" alt="${product.name}: ${product.desc}">
        </div>
        <div class="product-card__body">
          <div class="product-card__top">
            <span class="product-card__cat">${product.categoryLabel}</span>
            <span class="product-card__spec">${product.spec}</span>
          </div>
          <h3>${product.name}</h3>
          <p class="product-card__desc">${product.desc}</p>
          <div class="product-card__bottom">
            <span class="product-card__price">${formatPrice(product.price)}</span>
            <button class="add-btn" type="button" data-add="${product.id}" aria-label="Добавить в корзину: ${product.name}, ${formatPrice(product.price)}">
              <span>В корзину</span>
              <svg class="icon" aria-hidden="true"><use href="#i-plus"></use></svg>
            </button>
          </div>
        </div>
      </article>`;
  }

  function getVisibleProducts() {
    let list = PRODUCTS.filter((product) => {
      if (state.category !== 'all' && product.category !== state.category) return false;
      if (state.price === 'under2000' && product.price >= 2000) return false;
      if (state.price === '2000to4000' && (product.price < 2000 || product.price > 4000)) return false;
      if (state.price === 'over4000' && product.price < 4000) return false;
      return true;
    });

    if (state.sort === 'priceAsc') list = list.slice().sort((a, b) => a.price - b.price || a.order - b.order);
    else if (state.sort === 'priceDesc') list = list.slice().sort((a, b) => b.price - a.price || a.order - b.order);
    else if (state.sort === 'new') list = list.slice().sort((a, b) => Number(b.isNew) - Number(a.isNew) || a.order - b.order);
    else list = list.slice().sort((a, b) => a.order - b.order);

    return list;
  }

  function renderCatalog() {
    const list = getVisibleProducts();
    productGrid.innerHTML = list.map((product, index) => productCardHTML(product, index)).join('');
    productGrid.hidden = list.length === 0;
    catalogEmpty.hidden = list.length !== 0;

    if (list.length === 0) {
      resultsCount.textContent = 'Ничего не найдено';
    } else if (list.length === PRODUCTS.length) {
      resultsCount.textContent = `Показано ${list.length} ${plural(list.length, ['изделие', 'изделия', 'изделий'])} из ${PRODUCTS.length}`;
    } else {
      resultsCount.textContent = `Найдено ${list.length} ${plural(list.length, ['изделие', 'изделия', 'изделий'])} из ${PRODUCTS.length}`;
    }

    const hasFilter = state.category !== 'all' || state.price !== 'all';
    resetFilters.hidden = !hasFilter;
    initReveals();
  }

  function syncFilterControls() {
    categoryFilters.querySelectorAll('[data-category]').forEach((button) => {
      const active = button.dataset.category === state.category;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    priceFilter.value = state.price;
    sortFilter.value = state.sort;
  }

  function resetAllFilters() {
    state.category = 'all';
    state.price = 'all';
    state.sort = 'popular';
    syncFilterControls();
    renderCatalog();
    announce('Фильтры сброшены. Показана вся коллекция.');
  }

  categoryFilters.addEventListener('click', (event) => {
    const button = event.target.closest('[data-category]');
    if (!button) return;
    if (state.category === button.dataset.category) return;
    state.category = button.dataset.category;
    syncFilterControls();
    renderCatalog();
    announce(`Выбрана категория: ${button.textContent.trim()}. ${resultsCount.textContent}.`);
  });

  priceFilter.addEventListener('change', () => {
    state.price = priceFilter.value;
    renderCatalog();
    announce(resultsCount.textContent);
  });

  sortFilter.addEventListener('change', () => {
    state.sort = sortFilter.value;
    renderCatalog();
    announce('Порядок изделий изменён.');
  });

  resetFilters.addEventListener('click', resetAllFilters);
  $('emptyReset').addEventListener('click', resetAllFilters);

  productGrid.addEventListener('click', (event) => {
    const button = event.target.closest('[data-add]');
    if (!button) return;
    const id = button.dataset.add;
    if (!addToCart(id)) return;

    const label = button.querySelector('span');
    const use = button.querySelector('use');
    button.classList.add('is-added');
    if (label) label.textContent = 'Добавлено';
    if (use) use.setAttribute('href', '#i-check');
    window.clearTimeout(button._resetTimer);
    button._resetTimer = window.setTimeout(() => {
      if (!button.isConnected) return;
      button.classList.remove('is-added');
      if (label) label.textContent = 'В корзину';
      if (use) use.setAttribute('href', '#i-plus');
    }, 1300);
  });

  /* ---------- Корзина ---------- */

  function loadCart() {
    state.cart.clear();
    try {
      const raw = window.localStorage.getItem(CART_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return;
      parsed.forEach((entry) => {
        if (!entry || typeof entry.id !== 'string') return;
        const product = productById(entry.id);
        const qty = Number(entry.qty);
        if (product && Number.isInteger(qty) && qty > 0) {
          state.cart.set(entry.id, Math.min(qty, MAX_QTY));
        }
      });
    } catch (error) {
      state.cart.clear();
    }
  }

  function saveCart() {
    try {
      if (state.cart.size === 0) window.localStorage.removeItem(CART_KEY);
      else window.localStorage.setItem(CART_KEY, JSON.stringify(Array.from(state.cart, ([id, qty]) => ({ id, qty }))));
    } catch (error) {
      /* Хранилище может быть недоступно в приватном режиме: корзина продолжит работать в памяти. */
    }
  }

  function getCartTotals() {
    let count = 0;
    let total = 0;
    state.cart.forEach((qty, id) => {
      const product = productById(id);
      if (!product) return;
      count += qty;
      total += qty * product.price;
    });
    return { count, total };
  }

  function cartItemHTML(product, qty) {
    return `
      <li class="cart-item" data-id="${product.id}">
        <div class="cart-item__thumb" style="--tone:${product.tone}">
          <img src="${product.image}" width="86" height="86" alt="" loading="lazy" decoding="async">
        </div>
        <div class="cart-item__info">
          <div class="cart-item__top">
            <h3>${product.name}</h3>
            <button class="cart-item__remove" type="button" data-cart-action="remove" data-id="${product.id}" aria-label="Удалить из корзины: ${product.name}">
              <svg class="icon" aria-hidden="true"><use href="#i-trash"></use></svg>
            </button>
          </div>
          <p class="cart-item__spec">${product.spec} · ${formatPrice(product.price)} / шт.</p>
          <div class="cart-item__bottom">
            <div class="qty" role="group" aria-label="Количество: ${product.name}">
              <button type="button" data-cart-action="dec" data-id="${product.id}" aria-label="Уменьшить количество: ${product.name}" ${qty <= 1 ? 'disabled' : ''}>
                <svg class="icon" aria-hidden="true"><use href="#i-minus"></use></svg>
              </button>
              <output aria-label="Количество: ${product.name}">${qty}</output>
              <button type="button" data-cart-action="inc" data-id="${product.id}" aria-label="Увеличить количество: ${product.name}" ${qty >= MAX_QTY ? 'disabled' : ''}>
                <svg class="icon" aria-hidden="true"><use href="#i-plus"></use></svg>
              </button>
            </div>
            <span class="cart-item__price">${formatPrice(product.price * qty)}</span>
          </div>
        </div>
      </li>`;
  }

  function renderCartItems() {
    const html = [];
    state.cart.forEach((qty, id) => {
      const product = productById(id);
      if (product) html.push(cartItemHTML(product, qty));
    });
    cartItems.innerHTML = html.join('');
  }

  function updateCartUI() {
    const { count, total } = getCartTotals();
    cartCount.textContent = String(count);
    cartOpenBtn.setAttribute('aria-label', `Корзина ${count}`);
    cartEmpty.hidden = count > 0;
    cartFilled.hidden = count === 0;
    cartHeadCount.textContent = count > 0 ? `· ${count}` : '';
    cartTotal.textContent = formatPrice(total);
    checkoutTotal.textContent = formatPrice(total);
    cartSummaryCount.textContent = count > 0 ? `· ${count} ${plural(count, ['изделие', 'изделия', 'изделий'])}` : '';
    clearCartBtn.hidden = count === 0;
    renderCartItems();
    syncCartView();
  }

  function syncCartView() {
    const count = getCartTotals().count;
    if (state.view !== 'cart' && count === 0 && state.view !== 'success') state.view = 'cart';
    cartView.hidden = state.view !== 'cart';
    checkoutView.hidden = state.view !== 'checkout';
    orderSuccess.hidden = state.view !== 'success';
    cartFooter.hidden = state.view !== 'cart' || count === 0;
    toCheckout.disabled = count === 0;
  }

  function setCartView(view) {
    state.view = view;
    syncCartView();
    const body = cartDrawer.querySelector('.cart-drawer__body');
    if (body) body.scrollTop = 0;
  }

  function bumpCounter() {
    cartCount.classList.remove('is-bumped');
    void cartCount.offsetWidth;
    cartCount.classList.add('is-bumped');
  }

  function addToCart(id) {
    const product = productById(id);
    if (!product) return false;
    const current = state.cart.get(id) || 0;
    if (current >= MAX_QTY) {
      showToast(`В демо-корзине не больше ${MAX_QTY} одинаковых вещей.`);
      announce(`Для «${product.name}» достигнут лимит: ${MAX_QTY} штук.`);
      return false;
    }
    state.cart.set(id, current + 1);
    saveCart();
    updateCartUI();
    bumpCounter();
    const message = `${product.name} в корзине`;
    showToast(message, true);
    announce(`${message}. Товаров в корзине: ${getCartTotals().count}.`);
    return true;
  }

  function restoreFocus(element, fallback) {
    const target = element && element.isConnected && !element.closest('[inert]') && element.getClientRects().length > 0
      ? element
      : fallback;
    if (target && typeof target.focus === 'function') {
      target.focus({ preventScroll: true });
    }
  }

  function openCart(view = 'cart') {
    window.clearTimeout(cartCloseTimer);
    window.clearTimeout(toastTimer);
    toast.hidden = true;
    const hadMenuOpen = menuOpenState;
    const previousFocus = document.activeElement instanceof HTMLElement && document.activeElement !== document.body
      ? document.activeElement
      : cartOpenBtn;
    if (hadMenuOpen) closeMobileMenu(false);
    lastFocusBeforeCart = hadMenuOpen ? cartOpenBtn : previousFocus;
    cartOpenState = true;
    state.view = view === 'checkout' && state.cart.size > 0 ? 'checkout' : 'cart';
    updateCartUI();
    syncInert();
    document.body.classList.add('no-scroll');
    cartBackdrop.hidden = false;
    cartDrawer.hidden = false;
    void cartDrawer.offsetWidth;
    cartBackdrop.classList.add('is-open');
    cartDrawer.classList.add('is-open');
    cartDrawer.focus({ preventScroll: true });
    window.setTimeout(() => {
      if (!cartOpenState) return;
      if (state.view === 'checkout') checkoutName.focus({ preventScroll: true });
      else cartCloseBtn.focus({ preventScroll: true });
    }, 70);
  }

  function closeCart(restore = true) {
    if (!cartOpenState) return;
    cartOpenState = false;
    cartBackdrop.classList.remove('is-open');
    cartDrawer.classList.remove('is-open');
    syncInert();
    syncBodyLock();
    if (restore) restoreFocus(lastFocusBeforeCart, cartOpenBtn);
    window.clearTimeout(cartCloseTimer);
    cartCloseTimer = window.setTimeout(() => {
      if (cartOpenState) return;
      cartDrawer.hidden = true;
      cartBackdrop.hidden = true;
      resetCheckoutForm();
      setCartView('cart');
    }, 360);
  }

  function clearCart() {
    state.cart.clear();
    saveCart();
    updateCartUI();
    if (cartOpenState) {
      setCartView('cart');
      cartCloseBtn.focus({ preventScroll: true });
    }
    showToast('Корзина очищена');
    announce('Корзина очищена.');
  }

  cartOpenBtn.addEventListener('click', () => openCart('cart'));
  cartCloseBtn.addEventListener('click', () => closeCart(true));
  cartBackdrop.addEventListener('click', () => closeCart(true));
  clearCartBtn.addEventListener('click', clearCart);

  const emptyCatalogLink = $('emptyCatalogLink');
  emptyCatalogLink.addEventListener('click', (event) => {
    event.preventDefault();
    closeCart(false);
    window.setTimeout(() => {
      const target = document.getElementById('catalog');
      if (target) target.scrollIntoView({ behavior: reducedMotion.matches ? 'auto' : 'smooth', block: 'start' });
    }, 90);
  });

  cartItems.addEventListener('click', (event) => {
    const button = event.target.closest('[data-cart-action]');
    if (!button || button.disabled) return;
    const { cartAction: action, id } = button.dataset;
    const product = productById(id);
    const current = state.cart.get(id);
    if (!product || current == null) return;

    if (action === 'inc') {
      if (current >= MAX_QTY) {
        showToast(`В демо-корзине не больше ${MAX_QTY} одинаковых вещей.`);
        return;
      }
      state.cart.set(id, current + 1);
      saveCart();
      updateCartUI();
      bumpCounter();
      const next = cartItems.querySelector(`[data-cart-action="inc"][data-id="${id}"]`);
      const fallback = cartItems.querySelector(`[data-cart-action="dec"][data-id="${id}"]`);
      (next && !next.disabled ? next : fallback || cartCloseBtn).focus({ preventScroll: true });
      announce(`${product.name}: ${current + 1} шт. Сумма ${formatPrice(getCartTotals().total)}.`);
    } else if (action === 'dec') {
      if (current <= 1) return;
      state.cart.set(id, current - 1);
      saveCart();
      updateCartUI();
      const prev = cartItems.querySelector(`[data-cart-action="dec"][data-id="${id}"]`);
      const fallback = cartItems.querySelector(`[data-cart-action="inc"][data-id="${id}"]`);
      (prev && !prev.disabled ? prev : fallback || cartCloseBtn).focus({ preventScroll: true });
      announce(`${product.name}: ${current - 1} шт. Сумма ${formatPrice(getCartTotals().total)}.`);
    } else if (action === 'remove') {
      state.cart.delete(id);
      saveCart();
      updateCartUI();
      if (state.cart.size === 0) {
        cartCloseBtn.focus({ preventScroll: true });
        announce(`${product.name} удалён из корзины. Корзина пуста.`);
      } else {
        const nextRemove = cartItems.querySelector('[data-cart-action="remove"]');
        (nextRemove || cartCloseBtn).focus({ preventScroll: true });
        announce(`${product.name} удалён из корзины. Сумма ${formatPrice(getCartTotals().total)}.`);
      }
    }
  });

  toCheckout.addEventListener('click', () => {
    if (state.cart.size === 0) return;
    setCartView('checkout');
    window.setTimeout(() => checkoutName.focus({ preventScroll: true }), 30);
  });

  $('backToCart').addEventListener('click', () => {
    setCartView('cart');
    cartCloseBtn.focus({ preventScroll: true });
  });

  /* ---------- Проверка форм ---------- */

  function validateName(value) {
    const name = value.trim().replace(/\s+/g, ' ');
    if (!name) return 'Напишите имя: без него никак.';
    if (name.length < 2) return 'Имя из одного знака слишком загадочно. Напишите хотя бы два.';
    if (!/^[A-Za-zА-Яа-яЁё\s'-]+$/.test(name)) return 'В имени достаточно букв, пробела и дефиса.';
    if (name.length > 60) return 'Имя получилось слишком длинным: сократите до 60 знаков.';
    return '';
  }

  function validateContact(value) {
    const contact = value.trim();
    if (!contact) return 'Оставьте телефон или email, чтобы мы знали, куда отвечать.';
    if (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(contact) && contact.length <= 80) return '';
    const digits = contact.replace(/\D/g, '');
    if (digits.length >= 10 && digits.length <= 15 && /^[+\d\s()\-]+$/.test(contact)) return '';
    return 'Проверьте формат: например, anna@example.ru или +7 900 000-00-00.';
  }

  function setFieldError(input, errorElement, message) {
    if (message) {
      errorElement.textContent = message;
      input.setAttribute('aria-invalid', 'true');
    } else {
      errorElement.textContent = '';
      input.removeAttribute('aria-invalid');
    }
  }

  function bindLiveValidation(input, errorElement, validator) {
    input.addEventListener('input', () => {
      if (input.getAttribute('aria-invalid') === 'true') {
        setFieldError(input, errorElement, validator(input.value));
      }
    });
  }

  bindLiveValidation(checkoutName, checkoutNameError, validateName);
  bindLiveValidation(checkoutContact, checkoutContactError, validateContact);
  bindLiveValidation(bookingName, bookingNameError, validateName);
  bindLiveValidation(bookingContact, bookingContactError, validateContact);

  function resetCheckoutForm() {
    checkoutForm.reset();
    setFieldError(checkoutName, checkoutNameError, '');
    setFieldError(checkoutContact, checkoutContactError, '');
  }

  checkoutForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const nameError = validateName(checkoutName.value);
    const contactError = validateContact(checkoutContact.value);
    setFieldError(checkoutName, checkoutNameError, nameError);
    setFieldError(checkoutContact, checkoutContactError, contactError);

    if (nameError || contactError) {
      (nameError ? checkoutName : checkoutContact).focus();
      announce('Проверьте выделенные поля формы.');
      return;
    }
    if (state.cart.size === 0) {
      setCartView('cart');
      return;
    }

    const { count, total } = getCartTotals();
    const name = checkoutName.value.trim().replace(/\s+/g, ' ');
    const orderNumber = makeDemoNumber('ТК');

    $('successName').textContent = name;
    $('successNumber').textContent = `№ ${orderNumber}`;
    $('successItems').textContent = `${count} ${plural(count, ['изделие', 'изделия', 'изделий'])}`;
    $('successTotal').textContent = formatPrice(total);

    state.cart.clear();
    saveCart();
    updateCartUI();
    setCartView('success');
    cartCount.classList.remove('is-bumped');
    resetCheckoutForm();
    window.setTimeout(() => {
      if (cartOpenState) $('successClose').focus({ preventScroll: true });
    }, 40);
    announce(`Демо-заказ № ${orderNumber} оформлен. Это демонстрация: заявка не отправлена, оплата и доставка не выполнялись.`);
  });

  $('successClose').addEventListener('click', () => closeCart(true));

  /* ---------- Форма записи в мастерскую ---------- */

  function resetBookingErrors() {
    setFieldError(bookingName, bookingNameError, '');
    setFieldError(bookingContact, bookingContactError, '');
  }

  function showBookingForm() {
    bookingFormWrap.hidden = false;
    bookingSuccess.hidden = true;
    bookingModal.setAttribute('aria-labelledby', 'bookingTitle');
    bookingModal.setAttribute('aria-describedby', 'bookingDesc');
  }

  function openBooking(format) {
    window.clearTimeout(bookingCloseTimer);
    window.clearTimeout(toastTimer);
    toast.hidden = true;
    if (menuOpenState) {
      closeMobileMenu(false);
      lastFocusBeforeBooking = burger;
    } else {
      lastFocusBeforeBooking = document.activeElement instanceof HTMLElement && document.activeElement !== document.body
        ? document.activeElement
        : cartOpenBtn;
    }
    bookingOpenState = true;
    syncInert();
    document.body.classList.add('no-scroll');
    showBookingForm();
    bookingForm.reset();
    resetBookingErrors();
    bookingFormat.value = Object.prototype.hasOwnProperty.call(BOOKING_FORMATS, format) ? format : 'first';
    bookingModal.hidden = false;
    bookingBackdrop.hidden = false;
    void bookingModal.offsetWidth;
    bookingBackdrop.classList.add('is-open');
    bookingModal.classList.add('is-open');
    bookingModal.focus({ preventScroll: true });
    window.setTimeout(() => {
      if (bookingOpenState) bookingName.focus({ preventScroll: true });
    }, 70);
  }

  function closeBooking(restore = true) {
    if (!bookingOpenState) return;
    bookingOpenState = false;
    bookingBackdrop.classList.remove('is-open');
    bookingModal.classList.remove('is-open');
    syncInert();
    syncBodyLock();
    if (restore) restoreFocus(lastFocusBeforeBooking, bookingOpenBtnFallback());
    window.clearTimeout(bookingCloseTimer);
    bookingCloseTimer = window.setTimeout(() => {
      if (bookingOpenState) return;
      bookingModal.hidden = true;
      bookingBackdrop.hidden = true;
      bookingForm.reset();
      resetBookingErrors();
      showBookingForm();
    }, 330);
  }

  function bookingOpenBtnFallback() {
    return document.querySelector('[data-open-booking]') || cartOpenBtn;
  }

  document.addEventListener('click', (event) => {
    const trigger = event.target.closest('[data-open-booking]');
    if (!trigger) return;
    openBooking(trigger.dataset.openBooking);
  });

  bookingCloseBtn.addEventListener('click', () => closeBooking(true));
  bookingBackdrop.addEventListener('click', () => closeBooking(true));

  bookingForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const nameError = validateName(bookingName.value);
    const contactError = validateContact(bookingContact.value);
    setFieldError(bookingName, bookingNameError, nameError);
    setFieldError(bookingContact, bookingContactError, contactError);

    if (nameError || contactError) {
      (nameError ? bookingName : bookingContact).focus();
      return;
    }

    const formatKey = Object.prototype.hasOwnProperty.call(BOOKING_FORMATS, bookingFormat.value) ? bookingFormat.value : 'first';
    const name = bookingName.value.trim().replace(/\s+/g, ' ');
    const number = makeDemoNumber('ЗП');
    bookingNumber.textContent = `№ ${number}`;
    bookingSuccessText.textContent = `Спасибо, ${name}! Вы выбрали формат «${BOOKING_FORMATS[formatKey]}». В настоящей мастерской мы бы связались с вами по оставленному контакту, чтобы подтвердить время.`;
    bookingFormWrap.hidden = true;
    bookingSuccess.hidden = false;
    bookingModal.setAttribute('aria-labelledby', 'bookingSuccessTitle');
    bookingModal.removeAttribute('aria-describedby');
    window.setTimeout(() => {
      if (bookingOpenState) bookingSuccessTitle.focus({ preventScroll: true });
    }, 30);
    announce(`Демо-заявка № ${number} на формат «${BOOKING_FORMATS[formatKey]}» показана. Заявка никуда не отправлена.`);
  });

  $('bookingSuccessClose').addEventListener('click', () => closeBooking(true));

  /* ---------- Мобильное меню ---------- */

  function openMobileMenu() {
    lastFocusBeforeMenu = document.activeElement instanceof HTMLElement ? document.activeElement : burger;
    menuOpenState = true;
    mobileMenu.hidden = false;
    burger.setAttribute('aria-expanded', 'true');
    burger.setAttribute('aria-label', 'Закрыть меню');
    siteHeader.classList.add('is-menu-open');
    syncInert();
    syncBodyLock();
    const firstLink = mobileMenu.querySelector('a, button');
    window.setTimeout(() => {
      if (menuOpenState && firstLink) firstLink.focus({ preventScroll: true });
    }, 40);
  }

  function closeMobileMenu(restore = true) {
    if (!menuOpenState) return;
    menuOpenState = false;
    mobileMenu.hidden = true;
    burger.setAttribute('aria-expanded', 'false');
    burger.setAttribute('aria-label', 'Открыть меню');
    siteHeader.classList.remove('is-menu-open');
    syncInert();
    syncBodyLock();
    if (restore) restoreFocus(lastFocusBeforeMenu, burger);
  }

  burger.addEventListener('click', () => {
    if (menuOpenState) closeMobileMenu(true);
    else openMobileMenu();
  });

  mobileMenu.addEventListener('click', (event) => {
    const link = event.target.closest('a[href^="#"]');
    if (link) closeMobileMenu(false);
  });

  /* ---------- Общая блокировка фона, инертные области, фокус ---------- */

  function syncInert() {
    const modalOpen = cartOpenState || bookingOpenState;
    siteHeader.inert = modalOpen;
    main.inert = modalOpen || menuOpenState;
    siteFooter.inert = modalOpen || menuOpenState;
  }

  function syncBodyLock() {
    document.body.classList.toggle('no-scroll', cartOpenState || bookingOpenState || menuOpenState);
  }

  function getFocusable(containers) {
    const roots = Array.isArray(containers) ? containers : [containers];
    const selector = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
    const nodes = [];
    roots.forEach((root) => {
      if (!root) return;
      root.querySelectorAll(selector).forEach((element) => {
        if (element.closest('[hidden]') || element.closest('[inert]')) return;
        if (element.getClientRects().length === 0) return;
        nodes.push(element);
      });
    });
    return nodes;
  }

  function trapFocus(containers, event) {
    if (event.key !== 'Tab') return;
    const focusable = getFocusable(containers);
    if (!focusable.length) {
      event.preventDefault();
      return;
    }
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const active = document.activeElement;
    const roots = Array.isArray(containers) ? containers : [containers];
    const inside = roots.some((root) => root.contains(active));

    if (event.shiftKey) {
      if (!inside || active === first) {
        event.preventDefault();
        last.focus();
      }
    } else if (!inside || active === last) {
      event.preventDefault();
      first.focus();
    }
  }

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      if (bookingOpenState) {
        event.preventDefault();
        closeBooking(true);
      } else if (cartOpenState) {
        event.preventDefault();
        closeCart(true);
      } else if (menuOpenState) {
        event.preventDefault();
        closeMobileMenu(true);
      }
      return;
    }
    if (event.key === 'Tab') {
      if (bookingOpenState) trapFocus(bookingModal, event);
      else if (cartOpenState) trapFocus(cartDrawer, event);
      else if (menuOpenState) trapFocus([siteHeader, mobileMenu], event);
    }
  });

  /* ---------- Тост ---------- */

  function showToast(message, withCartLink = false) {
    window.clearTimeout(toastTimer);
    toastText.textContent = message;
    toastCart.hidden = !withCartLink;
    toast.hidden = false;
    toast.style.animation = 'none';
    void toast.offsetWidth;
    toast.style.animation = '';
    toastTimer = window.setTimeout(() => { toast.hidden = true; }, withCartLink ? 4200 : 2600);
  }

  toastCart.addEventListener('click', () => {
    window.clearTimeout(toastTimer);
    toast.hidden = true;
    openCart('cart');
  });

  /* ---------- Инициализация ---------- */

  function initHeader() {
    const onScroll = () => siteHeader.classList.toggle('is-scrolled', window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  function initYear() {
    const year = $('year');
    if (year) year.textContent = String(new Date().getFullYear());
  }

  function init() {
    initHeader();
    initYear();
    syncFilterControls();
    loadCart();
    renderCatalog();
    updateCartUI();
    initReveals();

    if (reducedMotion.addEventListener) {
      reducedMotion.addEventListener('change', () => initReveals());
    }

    const desktopQuery = window.matchMedia('(min-width: 1181px)');
    const onDesktop = (event) => { if (event.matches && menuOpenState) closeMobileMenu(false); };
    if (desktopQuery.addEventListener) desktopQuery.addEventListener('change', onDesktop);
    else if (desktopQuery.addListener) desktopQuery.addListener(onDesktop);

    window.addEventListener('storage', (event) => {
      if (event.key !== CART_KEY) return;
      loadCart();
      updateCartUI();
    });
  }

  init();
})();
