import { myProduct } from "./script.js";

document.addEventListener('DOMContentLoaded', () => {
  const productContainer = document.getElementById('productContainer');
  const favoriteContainer = document.getElementById('favoriteContainer');
  const catalogBtn = document.getElementById('catalogBtn');
  const catalogModal = document.getElementById('catalogModal');
  const favoriteBtn = document.getElementById('favoriteBtn');
  const cartBtn = document.getElementById('cartBtn');
  const cartModalOverlay = document.getElementById('cartModalOverlay');
  const cartItemsContainer = document.querySelector('.cart-items-container');
  const cartTotalPrice = document.getElementById('cartTotalPrice');
  const closeCartBtn = document.getElementById('closeCartBtn');
  const cartCountElement = document.querySelector('.cart-count');
  const favoriteCountElement = document.querySelector('.favorite-count');

  let cart = JSON.parse(localStorage.getItem('shoppingCart')) || [];
  let favorites = JSON.parse(localStorage.getItem('favorites')) || [];

  function saveCart() { localStorage.setItem('shoppingCart', JSON.stringify(cart)); }
  function saveFavorites() { localStorage.setItem('favorites', JSON.stringify(favorites)); }
  function updateCartCount() { cartCountElement.textContent = cart.reduce((s, i) => s + i.quantity, 0); }
  function updateFavoriteCount() { favoriteCountElement.textContent = favorites.length; }

  function createCardHTML(p) {
    return `
      <div class="pro-card" data-id="${p.id}" data-category="${p.category}">
        <img src="${p.image}" class="pro-img" />
        <img src="./img/heart.png" class="favorite-icon" data-id="${p.id}" />
        <p class="pro-title">${p.title}</p>
        <span class="pro-price">${p.price} сом</span>
        <span class="pro-gramm">${p.gramm} gr</span>
        <button class="pro-btn" data-id="${p.id}">В корзину</button>
      </div>`;
  }

  function renderProducts(list) {
    productContainer.innerHTML = list.map(createCardHTML).join('');
    updateFavoriteIcons();
    setupAddToCartListeners();
  }

  function addToCart(id) {
    const product = myProduct.find(p => p.id === id);
    if (!product) return;
    const existing = cart.find(i => i.id === id);
    if (existing) existing.quantity++;
    else cart.push({ ...product, quantity: 1 });
    saveCart();
    updateCartCount();
    renderCart();
  }

  function renderCart() {
    if (cart.length === 0) {
      cartItemsContainer.innerHTML = '<p>Ваша корзина пуста.</p>';
      cartTotalPrice.textContent = '0';
      return;
    }
    cartItemsContainer.innerHTML = cart.map(it => `
      <div class="cart-item" data-id="${it.id}">
        <img src="${it.image}" alt="${it.title}" />
        <div style="flex:1">
          <p style="font-weight:600">${it.title}</p>
          <p>${it.price} сом</p>
        </div>
        <div style="display:flex;align-items:center;gap:6px">
          <button class="quantity-minus" data-id="${it.id}">-</button>
          <span>${it.quantity}</span>
          <button class="quantity-plus" data-id="${it.id}">+</button>
        </div>
        <button class="remove-item-btn" data-id="${it.id}">×</button>
      </div>`).join('');
    const total = cart.reduce((s, i) => s + i.price * i.quantity, 0);
    cartTotalPrice.textContent = total;
  }

  function toggleFavorite(id) {
    const idx = favorites.indexOf(id);
    if (idx === -1) favorites.push(id);
    else favorites.splice(idx, 1);
    saveFavorites();
    updateFavoriteIcons();
    updateFavoriteCount();
  }

  function updateFavoriteIcons() {
    document.querySelectorAll('.favorite-icon').forEach(icon => {
      const id = +icon.dataset.id;
      if (favorites.includes(id)) icon.classList.add('active');
      else icon.classList.remove('active');
    });
  }

  function renderFavoritesList() {
    if (favorites.length === 0) {
      favoriteContainer.innerHTML = '<p>Нет избранных товаров.</p>';
      return;
    }
    const favProducts = myProduct.filter(p => favorites.includes(p.id));
    favoriteContainer.innerHTML = favProducts.map(createCardHTML).join('');
    updateFavoriteIcons();
    setupAddToCartListeners();
  }

  function setupAddToCartListeners() {
    document.querySelectorAll('.pro-btn').forEach(btn => {
      btn.onclick = e => addToCart(+e.target.dataset.id);
    });
  }

  document.addEventListener('click', (e) => {
    const t = e.target;
    if (t.classList.contains('favorite-icon')) {
      toggleFavorite(+t.dataset.id);
      renderFavoritesList();
    }
    if (t.classList.contains('quantity-plus')) {
      const id = +t.dataset.id;
      const it = cart.find(i => i.id === id);
      if (it) { it.quantity++; saveCart(); renderCart(); updateCartCount(); }
    }
    if (t.classList.contains('quantity-minus')) {
      const id = +t.dataset.id;
      const it = cart.find(i => i.id === id);
      if (it) {
        it.quantity--;
        if (it.quantity <= 0) cart = cart.filter(i => i.id !== id);
        saveCart(); renderCart(); updateCartCount();
      }
    }
    if (t.classList.contains('remove-item-btn')) {
      cart = cart.filter(i => i.id !== +t.dataset.id);
      saveCart(); renderCart(); updateCartCount();
    }
  });

  catalogBtn.onclick = () => catalogModal.classList.toggle('open');
  catalogModal.querySelectorAll('.category-item').forEach(btn => {
    btn.onclick = () => {
      const c = btn.dataset.category;
      renderProducts(c === 'Все' ? myProduct : myProduct.filter(p => p.category === c));
      catalogModal.classList.remove('open');
    };
  });

  favoriteBtn.onclick = () => {
    const hidden = favoriteContainer.classList.contains('hidden');
    if (hidden) {
      renderFavoritesList();
      favoriteContainer.classList.remove('hidden');
      productContainer.classList.add('hidden');
    } else {
      favoriteContainer.classList.add('hidden');
      productContainer.classList.remove('hidden');
    }
  };

  cartBtn.onclick = () => { renderCart(); cartModalOverlay.style.display = 'flex'; };
  closeCartBtn.onclick = () => cartModalOverlay.style.display = 'none';
  cartModalOverlay.onclick = e => { if (e.target.id === 'cartModalOverlay') cartModalOverlay.style.display = 'none'; };

  renderProducts(myProduct);
  updateCartCount();
  updateFavoriteCount();
  renderCart();
});
