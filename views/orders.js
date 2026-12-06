function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function money(amount) {
  return `$${Number(amount).toFixed(2)}`;
}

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
    <section class="order">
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
  const content = orders.length
    ? orders.map(renderOrder).join('')
    : '<p class="empty">No orders yet.</p>';

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Orders · ${escapeHtml(user.name)}</title>
  <style>
    body { font-family: system-ui, sans-serif; max-width: 720px; margin: 40px auto; padding: 0 16px; color: #222; background: #fafafa; }
    h1 { margin-bottom: 4px; }
    .subtitle { color: #666; margin-top: 0; }
    .order { background: #fff; border: 1px solid #ddd; border-radius: 8px; padding: 16px 20px; margin: 20px 0; }
    .order header { display: flex; justify-content: space-between; align-items: baseline; }
    .order h2 { font-size: 1.1rem; margin: 0 0 12px; }
    time { color: #666; font-size: 0.9rem; }
    table { width: 100%; border-collapse: collapse; table-layout: fixed; }
    th:first-child { width: 52%; }
    th, td { text-align: left; padding: 8px 4px; border-bottom: 1px solid #eee; }
    th { color: #666; font-weight: 600; font-size: 0.85rem; }
    tfoot td { font-weight: 700; border-bottom: none; }
    .num { text-align: right; font-variant-numeric: tabular-nums; }
    .empty { color: #666; }
  </style>
</head>
<body>
  <h1>Your orders</h1>
  <p class="subtitle">${escapeHtml(user.name)} · ${orders.length} ${orders.length === 1 ? 'order' : 'orders'}</p>
  ${content}
</body>
</html>`;
}

module.exports = { renderOrdersPage };
