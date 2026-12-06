const { escapeHtml, money, renderPage } = require('./layout');

function renderShopPage(user, products) {
  const cards = products
    .map(
      (product) => `
      <div class="card">
        ${product.imageUrl ? `<img src="${escapeHtml(product.imageUrl)}" alt="">` : ''}
        <h2>${escapeHtml(product.title)}</h2>
        <p>${escapeHtml(product.description)}</p>
        <div class="price">${money(product.price)}</div>
        <form method="POST" action="/users/${user._id}/cart">
          <input type="hidden" name="productId" value="${product._id}">
          <button type="submit">Add to cart</button>
        </form>
      </div>`
    )
    .join('');

  const body = `
    <h1>Shop</h1>
    <p class="subtitle">${products.length} ${products.length === 1 ? 'product' : 'products'}</p>
    ${products.length ? `<div class="products">${cards}</div>` : '<p class="empty">No products yet.</p>'}`;

  return renderPage({ title: 'Shop', user, active: 'shop', body });
}

module.exports = { renderShopPage };
