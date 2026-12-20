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

// ۲. راه اندازی فیلتر و جستجوی زنده
function setupSearchAndFilter() {
  const searchInput = document.querySelector('.search-input, #search-input, input[type="search"]');
  const filterButtons = document.querySelectorAll('.ftn-filter, [data-category]');

  let currentCategory = 'all';
  let currentSearchQuery = '';

  function applyFilters() {
    let filtered = allProducts;

    // فیلتر دسته‌بندی
    if (currentCategory !== 'all') {
      filtered = filtered.filter(p => p.category === currentCategory);
    }

    // فیلتر جستجو
    if (currentSearchQuery.trim() !== '') {
      const query = currentSearchQuery.trim().toLowerCase();
      filtered = filtered.filter(p => 
        p.title.toLowerCase().includes(query) || 
        p.description.toLowerCase().includes(query)
      );
    }

    renderProductList(filtered);
  }

  // رویداد تایپ در اینپوت جستجو
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      currentSearchQuery = e.target.value;
      applyFilters();
    });
  }

  // رویداد کلیک روی دکمه‌های فیلتر
  if (filterButtons.length > 0) {
    filterButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        filterButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentCategory = btn.getAttribute('data-filter') || btn.getAttribute('data-category') || 'all';
        applyFilters();
      });
    });
  }
}


// اجرای برنامه و فعال‌سازی فیلترها و جستجو
document.addEventListener('DOMContentLoaded', async () => {
  allProducts = await fetchProducts();
  const isProductsPage = window.location.pathname.includes('products.html');

  if (isProductsPage) {
    renderProductList(allProducts);
    setupSearchAndFilter();
  } else {
    const featured = allProducts.filter(p => p.isFeatured);
    renderProductList(featured);
  }
});