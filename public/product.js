const box = document.getElementById('product');
const id = new URLSearchParams(location.search).get('id');

async function loadProduct() {
  try {
    const res = await fetch(`/api/products/${encodeURIComponent(id)}`);
    if (!res.ok) throw new Error();
    const p = await res.json();
    document.title = p.name;
    box.innerHTML = `
      <img src="images/${p.id}.jpg" alt="${p.name}">
      <h1>${p.name}</h1>
      <p>${p.description}</p>
      <p class="price">₦${p.price.toLocaleString()}</p>
      <p><button id="add">Add to cart</button></p>
      <a href="index.html">Back to all products</a>`;

    document.getElementById('add').onclick = (e) => {
      const cart = JSON.parse(localStorage.getItem('cart') || '{}');
      cart[p.id] = (cart[p.id] || 0) + 1;
      localStorage.setItem('cart', JSON.stringify(cart));
      e.target.textContent = `Added (${cart[p.id]} in cart)`;
    };
  } catch {
    box.innerHTML = 'Product not found. <a href="index.html">Back to all products</a>';
  }
}

loadProduct();