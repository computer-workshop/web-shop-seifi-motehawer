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


function addToCart(productId, quantityToAdd=1) {
  const cart = getCart();
  const existingItem = cart.find(item => item.id === productId);
  const count = parseInt(quantityToAdd, 10) || 1;

  if (existingItem) {
    existingItem.quantity += count;
  } else {
    cart.push({ id: productId, quantity: count });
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
        </td>  
        <td><span>${product.title}</span></td>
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
    const quantityInput = document.querySelector('.quantity-input, #product-quantity, input[type="number"]');
    let quantity = 1;

     if (quantityInput && e.target.closest('.product-detail, .detail-container, main')) {
      quantity = parseInt(quantityInput.value, 10) || 1;
    }

    if (productId) {
      addToCart(productId, quantity);
    }
  }
});



function renderProductDetailPage() {

  const urlParams = new URLSearchParams(window.location.search);
  const productId = parseInt(urlParams.get('id'), 10);

  if (!productId) return;

  const product = allProducts.find(p => p.id === productId);

  if (!product) {
    const detailContainer = document.querySelector('.product-detail, main');
    if (detailContainer) {
      detailContainer.innerHTML = '<p style="text-align: center; padding: 50px;">محصول مورد نظر یافت نشد.</p>';
    }
    return;
  }


  document.title = `${product.title} | فروشگاه اینترنتی`;

  const imgElement = document.querySelector('.detail-img');
  if (imgElement) {
    imgElement.src = product.image;
    imgElement.alt = product.title;
  }


  const titleElement = document.querySelector('.detail-title');
  if (titleElement) {
    titleElement.textContent = product.title;
  }


  const descElement = document.querySelector('.detail-description');
  if (descElement) {
    descElement.textContent = product.description;
  }


  const priceElement = document.querySelector('.current-price');
  if (priceElement) {
    priceElement.textContent = `${product.price.toLocaleString('fa-IR')} تومان`;
  }


  const oldPriceElement = document.querySelector('.old-price');
  if (oldPriceElement) {
    if (product.oldPrice) {
      oldPriceElement.textContent = `${product.oldPrice.toLocaleString('fa-IR')} تومان`;
      oldPriceElement.style.display = 'inline';
    } else {
      oldPriceElement.style.display = 'none';
    }
  }


  const addToCartBtn = document.querySelector('.btn-primary, #add-to-cart-btn');
  if (addToCartBtn) {
    addToCartBtn.setAttribute('data-id', product.id);
    addToCartBtn.classList.add('btn-add-cart');
  }


  const relatedContainer = document.querySelector('.related-products .product-grid');
  if (relatedContainer) {

    let relatedProducts = allProducts.filter(p => p.category === product.category && p.id !== product.id);
    
    if (relatedProducts.length < 3) {
      const otherProducts = allProducts.filter(p => p.id !== product.id && !relatedProducts.includes(p));
      relatedProducts = [...relatedProducts, ...otherProducts].slice(0, 3);
    } else {
      relatedProducts = relatedProducts.slice(0, 3);
    }

    relatedContainer.innerHTML = relatedProducts.map(productscard).join('');
  }

}



function setupCheckout() {
  const checkoutBtn = document.querySelector('#checkout-btn');
  
  if (checkoutBtn) {
    checkoutBtn.addEventListener('click', (e) => {
      e.preventDefault();
      const cart = getCart();

      if (cart.length === 0) {
        alert('سبد خرید شما خالی است!');
        return;
      }

      localStorage.removeItem('shopping_cart');
      updateCartBadge();

      window.location.href = 'success.html';
    });
  }
}


// ==========================================
// مدیریت سفارش‌ها و صفحه سفارش‌های من (orders.html)
// ==========================================

// دریافت لیست سفارش‌ها از localStorage
function getOrders() {
  const orders = localStorage.getItem('my_orders');
  return orders ? JSON.parse(orders) : [];
}

// ذخیره یک سفارش جدید در localStorage
function saveOrder(newOrder) {
  const orders = getOrders();
  orders.unshift(newOrder); // افزودن سفارش جدید به ابتدای لیست
  localStorage.setItem('my_orders', JSON.stringify(orders));
}

// به‌روزرسانی تابع ثبت سفارش جهت ذخیره سابقه خرید
function setupCheckout() {
  const checkoutBtn = document.querySelector(' #checkout-btn');
  
  if (checkoutBtn) {
    checkoutBtn.addEventListener('click', (e) => {
      e.preventDefault();
      const cart = getCart();

      if (cart.length === 0) {
        alert('سبد خرید شما خالی است!');
        return;
      }

      // ۱. استخراج مشخصات و قیمت کل برای ثبت سفارش
      let grandTotal = 0;
      const orderItems = cart.map(item => {
        const product = allProducts.find(p => p.id === item.id);
        const price = product ? product.price : 0;
        const title = product ? product.title : 'محصول';
        grandTotal += price * item.quantity;
        return {
          id: item.id,
          title: title,
          quantity: item.quantity,
          price: price
        };
      });

      // ۲. ساخت شیء سفارش جدید
      const newOrder = {
        id: 'ORD-' + Math.floor(100000 + Math.random() * 900000),
        date: new Date().toLocaleDateString('fa-IR'),
        items: orderItems,
        totalPrice: grandTotal,
        status: 'تکمیل‌شده'
      };

      // ۳. ذخیره در localStorage
      saveOrder(newOrder);

      // ۴. پاک‌سازی سبد خرید
      localStorage.removeItem('shopping_cart');
      updateCartBadge();

      // ۵. انتقال به صفحه موفقیت
      window.location.href = 'success.html';
    });
  }
}

// رندر پویا در صفحه سفارش‌های من (orders.html)
function renderOrdersPage() {
  const ordersTableBody = document.querySelector('.orders-table tbody, #orders-list');
  if (!ordersTableBody) return;

  const orders = getOrders();

  if (orders.length === 0) {
    ordersTableBody.innerHTML = `
      <tr>
        <td colspan="5" style="text-align: center; padding: 30px; color: #666;">
          شما هنوز هیچ سفارشی ثبت نکرده‌اید.
        </td>
      </tr>
    `;
    return;
  }

  ordersTableBody.innerHTML = orders.map(order => {
    const itemsSummary = order.items.map(i => `${i.title} (${i.quantity.toLocaleString('fa-IR')} عدد)`).join('، ');
    
    return `
      <tr>
        <td><strong>#${order.id}</strong></td>
        <td>${order.date}</td>
        <td>${itemsSummary}</td>
        <td>${order.totalPrice.toLocaleString('fa-IR')} تومان</td>
        <td><span style="color: #27ae60; font-weight: bold;">${order.status}</span></td>
      </tr>
    `;
  }).join('');
}

function clearOrders() {
  const confirmDelete = confirm('آیا مطمئن هستید که می‌خواهید تمام سفارش‌ها را حذف کنید؟');

  if (confirmDelete) {
    localStorage.removeItem('my_orders');
    renderOrdersPage();
    alert('تمام سفارش‌ها حذف شدند.');
  }
}

function setupClearOrders() {
  const clearBtn = document.querySelector('#clear-orders-btn');

  if (clearBtn) {
    clearBtn.addEventListener('click', clearOrders);
  }
}


function setupHamburgerMenu() {
  const hamburgerBtn = document.getElementById('hamburger-btn');
  const navMenu = document.querySelector('.nav-menu, nav ul');

  if (hamburgerBtn && navMenu) {
    hamburgerBtn.addEventListener('click', () => {
      hamburgerBtn.classList.toggle('active');
      navMenu.classList.toggle('active');
    });

    document.addEventListener('click', (e) => {
      if (!hamburgerBtn.contains(e.target) && !navMenu.contains(e.target)) {
        hamburgerBtn.classList.remove('active');
        navMenu.classList.remove('active');
      }
    });
  }
}


document.addEventListener('DOMContentLoaded', async () => {
  allProducts = await fetchProducts();
  updateCartBadge();
    setupHamburgerMenu();

  const isProductsPage = window.location.pathname.includes('products.html');
  const isCartPage = window.location.pathname.includes('cart.html');
  const isDetailPage = window.location.pathname.includes('product.html');
  const isOrdersPage = window.location.pathname.includes('orders.html');

  if (isDetailPage) {
    renderProductDetailPage();
  } else if (isCartPage) {
    renderCartPage();
    setupCheckout();
  } else if (isOrdersPage) {
    renderOrdersPage(); 
    renderOrdersPage();
    setupClearOrders();

  } else if (isProductsPage) {
    renderProductList(allProducts);
    setupSearchAndFilter();
  } else {
    const featured = allProducts.filter(p => p.isFeatured);
    renderProductList(featured);
  }
});