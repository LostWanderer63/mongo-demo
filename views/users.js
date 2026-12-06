const { escapeHtml, renderPage } = require('./layout');

function renderUsersPage(users) {
  const list = users
    .map(
      (user) => `
      <li><a href="/users/${user._id}/shop">${escapeHtml(user.name)}</a> <span>${escapeHtml(user.email)}</span></li>`
    )
    .join('');

  const body = `
    <h1 style="margin-top: 32px">Who is shopping?</h1>
    <p class="subtitle">Pick a user to open their shop, cart and orders.</p>
    ${users.length ? `<ul class="users">${list}</ul>` : '<p class="empty">No users yet. Create one with POST /users.</p>'}`;

  return renderPage({ title: 'Pick a user', body });
}

module.exports = { renderUsersPage };
