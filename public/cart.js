const box = document.getElementById('cart');
let products = [];

const getCart = () => JSON.parse(localStorage.getItem('cart') || '{}');

function render() {
  const cart = getCart();
  const items = products.filter((p) => cart[p.id]);

  if (items.length === 0) {
    box.innerHTML = 'Your cart is empty. <a href="index.html">Browse products</a>';
    return;
  }

  const total = items.reduce((sum, p) => sum + p.price * cart[p.id], 0);

  box.innerHTML = items.map((p) => `
    <div class="row">
      <span>${p.name}</span>
      <span>
        <button data-id="${p.id}" data-change="-1" aria-label="Remove one">−</button>
        ${cart[p.id]}
        <button data-id="${p.id}" data-change="1" aria-label="Add one">+</button>
      </span>
      <strong>₦${(p.price * cart[p.id]).toLocaleString()}</strong>
       </div>`).join('') + `<p class="price">Total: ₦${total.toLocaleString()}</p>
    <button id="order">Place order</button>`;
}

box.addEventListener('click', (e) => {
  const { id, change } = e.target.dataset;
  if (!id) return;
  const cart = getCart();
  cart[id] += Number(change);
  if (cart[id] <= 0) delete cart[id];
  localStorage.setItem('cart', JSON.stringify(cart));
  render();
});

box.addEventListener('click', async (e) => {
  if (e.target.id !== 'order') return;
  e.target.disabled = true;
  const res = await fetch('/api/orders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ cart: getCart() }),
  });
  const data = await res.json();
  if (!res.ok) {
    alert(data.error);
    e.target.disabled = false;
    return;
  }
  localStorage.removeItem('cart');
  box.textContent = `Order #${data.orderId} placed. Total: ₦${data.total.toLocaleString()}`;
});

async function loadCart() {
  try {
    const res = await fetch('/api/products');
    if (!res.ok) throw new Error();
    products = await res.json();
    render();
  } catch {
    box.textContent = 'Could not load your cart. Check that the server is running, then refresh.';
  }
}

loadCart();
