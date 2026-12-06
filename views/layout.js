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

function renderPage({ title, user, active, body }) {
  const base = user ? `/users/${user._id}` : '';
  const link = (href, label, key) =>
    `<a href="${href}"${active === key ? ' class="active" aria-current="page"' : ''}>${label}</a>`;
  const nav = user
    ? `<nav>
        ${link(`${base}/shop`, 'Shop', 'shop')}
        ${link(`${base}/cart/page`, 'Cart', 'cart')}
        ${link(`${base}/orders/page`, 'Orders', 'orders')}
        <span class="who">${escapeHtml(user.name)} · <a href="/">switch user</a></span>
      </nav>`
    : '';

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(title)}</title>
  <style>
    body { font-family: system-ui, sans-serif; max-width: 760px; margin: 0 auto; padding: 0 16px 40px; color: #222; background: #fafafa; }
    nav { display: flex; gap: 20px; align-items: baseline; padding: 18px 0; border-bottom: 1px solid #ddd; margin-bottom: 24px; }
    nav a { color: #444; text-decoration: none; font-weight: 600; }
    nav a.active { color: #000; border-bottom: 2px solid #000; }
    nav .who { margin-left: auto; color: #666; font-size: 0.9rem; }
    nav .who a { font-weight: 400; color: #666; text-decoration: underline; }
    h1 { margin: 0 0 4px; }
    .subtitle { color: #666; margin: 0 0 20px; }
    .card { background: #fff; border: 1px solid #ddd; border-radius: 8px; padding: 16px 20px; margin: 16px 0; }
    .card header { display: flex; justify-content: space-between; align-items: baseline; }
    .card h2 { font-size: 1.1rem; margin: 0 0 8px; }
    .products { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 16px; }
    .products .card { margin: 0; display: flex; flex-direction: column; }
    .products img { width: 100%; height: 140px; object-fit: cover; border-radius: 6px; margin-bottom: 10px; background: #eee; }
    .products p { color: #555; flex: 1; margin: 0 0 12px; }
    .price { font-weight: 700; font-size: 1.05rem; margin-bottom: 12px; }
    time { color: #666; font-size: 0.9rem; }
    table { width: 100%; border-collapse: collapse; table-layout: fixed; }
    th:first-child { width: 46%; }
    th, td { text-align: left; padding: 8px 4px; border-bottom: 1px solid #eee; }
    th { color: #666; font-weight: 600; font-size: 0.85rem; }
    tfoot td { font-weight: 700; border-bottom: none; }
    .num { text-align: right; font-variant-numeric: tabular-nums; }
    .empty { color: #666; }
    form { margin: 0; }
    button { font: inherit; cursor: pointer; border-radius: 6px; padding: 8px 14px; border: 1px solid #222; background: #222; color: #fff; }
    button:hover { background: #000; }
    button.secondary { background: #fff; color: #b00020; border-color: #e3b5bc; padding: 4px 10px; font-size: 0.85rem; }
    button.secondary:hover { background: #fdf0f2; }
    .actions { display: flex; justify-content: flex-end; margin-top: 16px; }
    ul.users { list-style: none; padding: 0; }
    ul.users li { padding: 6px 0; }
    ul.users a { color: #222; font-weight: 600; }
    ul.users span { color: #666; }
  </style>
</head>
<body>
  ${nav}
  ${body}
</body>
</html>`;
}

module.exports = { escapeHtml, money, renderPage };
