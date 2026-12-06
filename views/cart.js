const { escapeHtml, money, renderPage } = require('./layout');

function renderCartPage(user, cart) {
  const rows = cart
    .map(
      (item) => `
        <tr>
          <td>${escapeHtml(item.title)}</td>
          <td class="num">${item.quantity}</td>
          <td class="num">${money(item.price)}</td>
          <td class="num">${money(item.price * item.quantity)}</td>
          <td class="num">
            <form method="POST" action="/users/${user._id}/cart/${item._id}/delete">
              <button type="submit" class="secondary">Delete</button>
            </form>
          </td>
        </tr>`
    )
    .join('');
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);

  const content = cart.length
    ? `<div class="card">
        <table>
          <thead>
            <tr><th>Product</th><th class="num">Qty</th><th class="num">Price</th><th class="num">Subtotal</th><th></th></tr>
          </thead>
          <tbody>${rows}</tbody>
          <tfoot>
            <tr><td colspan="3">Total</td><td class="num">${money(total)}</td><td></td></tr>
          </tfoot>
        </table>
        <form method="POST" action="/users/${user._id}/orders" class="actions">
          <button type="submit">Order now</button>
        </form>
      </div>`
    : `<p class="empty">Your cart is empty. <a href="/users/${user._id}/shop">Go to the shop</a>.</p>`;

  const body = `
    <h1>Your cart</h1>
    <p class="subtitle">${count} ${count === 1 ? 'item' : 'items'}</p>
    ${content}`;

  return renderPage({ title: 'Cart', user, active: 'cart', body });
}

module.exports = { renderCartPage };
