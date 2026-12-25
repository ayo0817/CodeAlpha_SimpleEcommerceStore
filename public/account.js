const message = document.getElementById('message');
const forms = document.getElementById('forms');
const logout = document.getElementById('logout');

function show(name) {
  forms.hidden = Boolean(name);
  logout.hidden = !name;
  message.textContent = name ? `You are logged in as ${name}.` : '';
}

async function send(url, data) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  const body = await res.json();
  if (!res.ok) throw new Error(body.error);
  return body;
}

for (const form of document.querySelectorAll('form')) {
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      const user = await send(`/api/${form.id}`, Object.fromEntries(new FormData(form)));
      form.reset();
      show(user.name);
    } catch (err) {
      message.textContent = err.message;
    }
  });
}

logout.onclick = async () => {
  await send('/api/logout', {});
  show(null);
};

fetch('/api/me').then((r) => r.json()).then(({ user }) => show(user?.name));
for (const box of document.querySelectorAll('.show')) {
  box.addEventListener('change', () => {
    const password = box.form.querySelector('[name="password"]');
    password.type = box.checked ? 'text' : 'password';
  });
}
