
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

document.addEventListener('DOMContentLoaded', renderProducts);