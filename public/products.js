const list = document.getElementById('products');

async function loadProducts() {
  try {
    const res = await fetch('/api/products');
    if (!res.ok) throw new Error();
    const products = await res.json();
    list.innerHTML = products.map((p) => `
      <a class="card" href="product.html?id=${p.id}">
      <img src="images/${p.id}.jpg" alt="${p.name}">
        <h2>${p.name}</h2>
        <p>${p.description}</p>
        <strong>₦${p.price.toLocaleString()}</strong>
      </a>`).join('');
  } catch {
    list.textContent = 'Could not load products. Check that the server is running, then refresh.';
  }
}

loadProducts();
