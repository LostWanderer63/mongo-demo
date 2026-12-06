const { escapeHtml, money, renderPage } = require('./layout');

function renderOrder(order) {
  const rows = order.items
    .map(
      (item) => `
        <tr>
          <td>${escapeHtml(item.product.title)}</td>
          <td class="num">${item.quantity}</td>
          <td class="num">${money(item.product.price)}</td>
          <td class="num">${money(item.product.price * item.quantity)}</td>
        </tr>`
    )
    .join('');
  const total = order.items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const date = new Date(order.createdAt).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' });

  return `
    <section class="card">
      <header>
        <h2>Order #${escapeHtml(order._id.toString().slice(-6))}</h2>
        <time>${escapeHtml(date)}</time>
      </header>
      <table>
        <thead>
          <tr><th>Product</th><th class="num">Qty</th><th class="num">Price</th><th class="num">Subtotal</th></tr>
        </thead>
        <tbody>${rows}</tbody>
        <tfoot>
          <tr><td colspan="3">Total</td><td class="num">${money(total)}</td></tr>
        </tfoot>
      </table>
    </section>`;
}

function renderOrdersPage(user, orders) {
  const body = `
    <h1>Your orders</h1>
    <p class="subtitle">${orders.length} ${orders.length === 1 ? 'order' : 'orders'}</p>
    ${orders.length ? orders.map(renderOrder).join('') : '<p class="empty">No orders yet.</p>'}`;

  return renderPage({ title: 'Orders', user, active: 'orders', body });
}

module.exports = { renderOrdersPage };
