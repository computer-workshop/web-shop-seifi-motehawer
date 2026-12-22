let allProducts = [];

async function fetchProducts() {
  try {
    const response = await fetch('products.json');
    if (!response.ok) {
      throw new Error('خطا در دریافت داده‌های محصولات');
    }

    return await response.json();
  } catch (error) {
    console.error('مشکل در دریافت داده‌ها:', error);
    return [];
  }
}

function productscard(product) {
  const oldPriceHTML = product.oldPrice
    ? `<span class="old-price">${product.oldPrice.toLocaleString('fa-IR')} تومان</span>`
    : '';

  const discountBadgeHTML = product.discount
    ? `<span class="badge-discount">${product.discount}</span>`
    : '';

  const priceFormatted = product.price < 0
    ? `${Math.abs(product.price).toLocaleString('fa-IR')}- تومان `
    : `${product.price.toLocaleString('fa-IR')} تومان `; 

  return `
    <article class="product-card" data-id="${product.id}" data-category="${product.category}">
      ${discountBadgeHTML}
      <a href="product.html?id=${product.id}" class="product-link">
        <img src="${product.image}" alt="${product.title}" class="product-img">
        <h3 class="product-name">${product.title}</h3>
      </a>    
      <p class="product-author">${product.description}</p>
      <div class="price-container">
        ${oldPriceHTML}
        <span class="current-price">${priceFormatted}</span>
      </div>
      <button class="btn btn-add-cart" data-id="${product.id}">افزودن به سبد</button>
    </article>
  `;
}


async function renderProducts() {
  const productGrid = document.querySelector('.product-grid');
  if (!productGrid) return;

  const products = await fetchProducts();
  if (products.length === 0) {
    productGrid.innerHTML = '<p style="grid-column: 1/-1; text-align: center; padding: 20px;">محصولی یافت نشد یا خطا در دریافت داده‌ها رخ داده است.</p>';
    return;
  }

  const isProductsPage = window.location.pathname.includes('products.html');


  const displaypro = isProductsPage
  ? products
  : products.filter(p => p.isFeatured);

  productGrid.innerHTML = displaypro.map(productscard).join('');
}

function renderProductList(productsToRender) {
  const productGrid = document.querySelector('.product-grid');
  if (!productGrid) return;

  if (productsToRender.length === 0) {
    productGrid.innerHTML = '<p style="grid-column: 1/-1; text-align: center; padding: 30px; font-size: 1.1rem; color: #666;">هیچ محصولی با این مشخصات یافت نشد.</p>';
    return;
  }

  productGrid.innerHTML = productsToRender.map(productscard).join('');
}


function setupSearchAndFilter() {
  const searchInput = document.querySelector('#search-input');
  const filterButtons = document.querySelectorAll('.ftn-filter, button[data-category]');

  let currentCategory = 'all';
  let currentSearchQuery = '';

  function applyFilters() {
    let filtered = allProducts;

    
    if (currentCategory !== 'all') {
      filtered = filtered.filter(p => p.category === currentCategory);
    }

    if (currentSearchQuery.trim() !== '') {
      const query = currentSearchQuery.trim().toLowerCase();
      filtered = filtered.filter(p => 
        p.title.toLowerCase().includes(query) || 
        p.description.toLowerCase().includes(query)
      );
    }

    renderProductList(filtered);
  }


  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      currentSearchQuery = e.target.value;
      applyFilters();
    });
  }

  if (filterButtons.length > 0) {
    filterButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        filterButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentCategory = 
        btn.getAttribute('data-category') ||
        'all';
        applyFilters();
      });
    });
  }
}



function getCart() {
  const cart = localStorage.getItem('shopping_cart');
  return cart ? JSON.parse(cart) : [];
}


function saveCart(cart) {
  localStorage.setItem('shopping_cart', JSON.stringify(cart));
  updateCartBadge();
}


function addToCart(productId) {
  const cart = getCart();
  const existingItem = cart.find(item => item.id === productId);

  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({ id: productId, quantity: 1 });
  }

  saveCart(cart);
  alert('محصول با موفقیت به سبد خرید اضافه شد!');
}


function updateItemQuantity(productId, change) {
  let cart = getCart();
  const item = cart.find(i => i.id === productId);

  if (item) {
    item.quantity += change;
    if (item.quantity <= 0) {
      cart = cart.filter(i => i.id !== productId);
    }
  }

  saveCart(cart);
  renderCartPage();
}


function removeFromCart(productId) {
  let cart = getCart();
  cart = cart.filter(i => i.id !== productId);
  saveCart(cart);
  renderCartPage();
}


function updateCartBadge() {
  const cartBadges = document.querySelectorAll('#cart-count');
  const cart = getCart();
  const totalCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  cartBadges.forEach(badge => {
    badge.textContent = totalCount.toLocaleString('fa-IR');
  });
}


function renderCartPage() {
  const cartTableBody = document.querySelector('.cart-table tbody');
  const totalPriceElement = document.querySelector('#total-price');
  const payablePriceElement = document.querySelector('.summary-total');

  if (!cartTableBody) return;

  const cart = getCart();

  if (cart.length === 0) {
    cartTableBody.innerHTML =` 
      <tr>
        <td colspan="5" style="text-align: center; padding: 30px;">سبد خرید شما خالی است.</td>
      </tr>
    `;
    if (totalPriceElement) totalPriceElement.textContent = '۰ تومان';
    if (payablePriceElement) payablePriceElement.textContent = '۰ تومان';
    return;
  }

  let grandTotal = 0;

  cartTableBody.innerHTML = cart.map(item => {
    const product = allProducts.find(p => p.id === item.id);
    if (!product) return '';

    const itemTotal = product.price * item.quantity;
    grandTotal += itemTotal;

    return `
      <tr>
        <td style="display: flex; align-items: center; gap: 10px;">
          <img src="${product.image}" alt="${product.title}" style="width: 80px; height: 80px; object-fit: cover; border-radius: 6px;">
          <span>${product.title}</span>
        </td>
        <td>${product.price.toLocaleString('fa-IR')} تومان</td>
        <td>
          <button onclick="updateItemQuantity(${product.id}, -1)" style="padding: 2px 8px; cursor: pointer;">-</button>
          <span style="margin: 0 8px;">${item.quantity.toLocaleString('fa-IR')}</span>
          <button onclick="updateItemQuantity(${product.id}, 1)" style="padding: 2px 8px; cursor: pointer;">+</button>
        </td>
        <td>${itemTotal.toLocaleString('fa-IR')} تومان</td>
        <td>
          <button onclick="removeFromCart(${product.id})" style="color: red; background: none; border: none; cursor: pointer;">حذف</button>
        </td>
      </tr>
    `;
  }).join('');

  if (totalPriceElement) {
    totalPriceElement.textContent = `${grandTotal.toLocaleString('fa-IR')} تومان`;
  }
  if (payablePriceElement) {
  payablePriceElement.textContent = `${grandTotal.toLocaleString('fa-IR')} تومان`;
}
}


document.addEventListener('click', (e) => {
  if (e.target.classList.contains('btn-add-cart')) {
    e.preventDefault();
    e.stopPropagation();
    const productId = parseInt(e.target.getAttribute('data-id'), 10);
    if (productId) {
      addToCart(productId);
    }
  }
});





document.addEventListener('DOMContentLoaded', async () => {
  allProducts = await fetchProducts();
  

  updateCartBadge();

  const isProductsPage = window.location.pathname.includes('products.html');
  const isCartPage = window.location.pathname.includes('cart.html');

  if (isCartPage) {

    renderCartPage();
  } else if (isProductsPage) {
    renderProductList(allProducts);
    setupSearchAndFilter();
  } else {
    const featured = allProducts.filter(p => p.isFeatured);
    renderProductList(featured);
  }
});