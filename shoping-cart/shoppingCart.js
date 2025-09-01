// Step 1: Constants
const TAX_RATE = 0.07;
const PROMO_CODES = {
  'SUMMER10': { type: 'percent', value: 0.10 },
  'FREESHIP': { type: 'fixed', value: 5.99 },
  'WELCOME20': { type: 'percent', value: 0.20, minSpend: 100 }
};

// Step 2: Products
const products = [
  { id: 'p1', name: 'Wireless Headphones', price: 59.99, image: '🎧' },
  { id: 'p2', name: 'Smart Watch', price: 199.99, image: '⌚' },
  { id: 'p3', name: 'Bluetooth Speaker', price: 49.99, image: '🔊' },
  { id: 'p4', name: 'Laptop Sleeve', price: 29.99, image: '💼' },
  { id: 'p5', name: 'Phone Charger', price: 19.99, image: '🔌' }
];

// Step 3: Cart
const cart = {
  items: [],
  promoCode: null,

  addItem(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;
    const existing = this.items.find(i => i.id === productId);
    if (existing) existing.quantity++;
    else this.items.push({ ...product, quantity: 1 });
    this.updateCart();
  },

  removeItem(productId) {
    const index = this.items.findIndex(i => i.id === productId);
    if (index !== -1) {
      if (this.items[index].quantity > 1) this.items[index].quantity--;
      else this.items.splice(index, 1);
    }
    this.updateCart();
  },

  calculateSubtotal() {
    return this.items.reduce((t, i) => t + i.price * i.quantity, 0);
  },

  calculateDiscount() {
    if (!this.promoCode) return 0;
    const subtotal = this.calculateSubtotal();
    const promo = PROMO_CODES[this.promoCode];
    if (!promo) return 0;
    if (promo.minSpend && subtotal < promo.minSpend) return 0;
    return promo.type === 'percent' ? subtotal * promo.value : promo.value;
  },

  calculateTax() {
    const subtotal = this.calculateSubtotal() - this.calculateDiscount();
    return subtotal * TAX_RATE;
  },

  calculateTotal() {
    return this.calculateSubtotal() - this.calculateDiscount() + this.calculateTax();
  },

  updateCart() {
    renderCartItems();
    updateCartSummary();
    document.getElementById('cart-summary').classList.toggle('hidden', this.items.length === 0);
    document.getElementById('empty-cart-message').classList.toggle('hidden', this.items.length > 0);
    saveCartToLocalStorage();
  },

  applyPromoCode(code) {
    if (PROMO_CODES[code]) this.promoCode = code;
    else {
      this.promoCode = null;
      alert("Invalid promo code");
    }
    this.updateCart();
  },

  clearCart() {
    this.items = [];
    this.promoCode = null;
    this.updateCart();
  }
};

// Step 4: Rendering
function renderProducts() {
  const catalog = document.getElementById('product-catalog');
  let html = '<h2>Available Products</h2>';
  products.forEach(p => {
    html += `
      <div class="product">
        <div><span>${p.image}</span> <span>${p.name}</span></div>
        <div>$${p.price.toFixed(2)} <button onclick="cart.addItem('${p.id}')">Add to Cart</button></div>
      </div>`;
  });
  catalog.innerHTML = html;
}

function renderCartItems() {
  const cartEl = document.getElementById('cart-items');
  let html = '';
  if (cart.items.length === 0) html = '<p id="empty-cart-message">Your cart is empty</p>';
  else {
    cart.items.forEach(i => {
      html += `
        <div class="product">
          <div>${i.image} ${i.name} x${i.quantity}</div>
          <div>$${(i.price * i.quantity).toFixed(2)} 
            <button onclick="cart.removeItem('${i.id}')">Remove</button>
          </div>
        </div>`;
    });
  }
  cartEl.innerHTML = html;
}

function updateCartSummary() {
  if (cart.items.length === 0) return;
  document.getElementById('subtotal').textContent = cart.calculateSubtotal().toFixed(2);
  document.getElementById('discount').textContent = cart.calculateDiscount().toFixed(2);
  document.getElementById('tax').textContent = cart.calculateTax().toFixed(2);
  document.getElementById('total').textContent = cart.calculateTotal().toFixed(2);
}

function generateReceipt(shippingInfo, paymentInfo) {
  const receipt = document.getElementById('receipt-content');
  let html = `<h3>Order Confirmation</h3><p>Date: ${new Date().toLocaleDateString()}</p><hr><h4>Items:</h4>`;
  cart.items.forEach(i => {
    html += `<p>${i.name} x${i.quantity} - $${(i.price * i.quantity).toFixed(2)}</p>`;
  });
  html += `<hr>
    <p>Subtotal: $${cart.calculateSubtotal().toFixed(2)}</p>
    <p>Discount: -$${cart.calculateDiscount().toFixed(2)}</p>
    <p>Tax: $${cart.calculateTax().toFixed(2)}</p>
    <p><strong>Total: $${cart.calculateTotal().toFixed(2)}</strong></p>`;

  if (shippingInfo) {
    html += `<hr><h4>Shipping To:</h4>
      <p>${shippingInfo.fullName}</p>
      <p>${shippingInfo.address}, ${shippingInfo.city}, ${shippingInfo.state}, ${shippingInfo.zip}</p>`;
  }

  if (paymentInfo) {
    html += `<hr><h4>Payment Info:</h4>
      <p>Card ending in ****${paymentInfo.cardNumber.slice(-4)}</p>`;
  }

  html += `<hr><p>Thank you for your order!</p>`;
  receipt.innerHTML = html;

  document.getElementById('receipt').classList.remove('hidden');
  document.getElementById('shopping-cart').classList.add('hidden');
  document.getElementById('product-catalog').classList.add('hidden');
  document.getElementById('shipping-section').classList.add('hidden');
  document.getElementById('payment-section').classList.add('hidden');
}

// Step 5: LocalStorage
function saveCartToLocalStorage() {
  localStorage.setItem('shoppingCart', JSON.stringify({ items: cart.items, promoCode: cart.promoCode }));
}
function loadCartFromLocalStorage() {
  const saved = localStorage.getItem('shoppingCart');
  if (saved) {
    const data = JSON.parse(saved);
    cart.items = data.items || [];
    cart.promoCode = data.promoCode;
    cart.updateCart();
  }
}

// Step 6: Events
function setupEventListeners() {
  document.getElementById('apply-promo').addEventListener('click', () => {
    const code = document.getElementById('promo-code').value.trim().toUpperCase();
    if (code) cart.applyPromoCode(code);
  });

  document.getElementById('checkout-btn').addEventListener('click', () => {
    if (cart.items.length === 0) {
      alert('Your cart is empty!');
      return;
    }
    document.getElementById('shipping-section').classList.remove('hidden');
    document.getElementById('shopping-cart').classList.add('hidden');
  });

  // FIX: button now matches test id
  document.getElementById('shipping-continue').addEventListener('click', () => {
    const fullName = document.getElementById('full-name').value.trim();
    const address = document.getElementById('address').value.trim();
    const city = document.getElementById('city').value.trim();
    const state = document.getElementById('state').value.trim();
    const zip = document.getElementById('zip').value.trim();

    if (!fullName || !address || !city || !state || !zip) {
      alert('Please fill out all shipping details.');
      return;
    }

    window.shippingInfo = { fullName, address, city, state, zip };
    document.getElementById('shipping-section').classList.add('hidden');
    document.getElementById('payment-section').classList.remove('hidden');
  });

  document.getElementById('place-order-button').addEventListener('click', () => {
    const cardNumber = document.getElementById('card-number').value.trim();
    const expiry = document.getElementById('expiry').value.trim();
    const cvv = document.getElementById('cvv').value.trim();

    if (!cardNumber || !expiry || !cvv) {
      alert('Please fill out all payment details.');
      return;
    }

    const paymentInfo = { cardNumber, expiry, cvv };
    generateReceipt(window.shippingInfo, paymentInfo);
    cart.clearCart();
  });

  document.getElementById('new-order-btn').addEventListener('click', () => {
    document.getElementById('receipt').classList.add('hidden');
    document.getElementById('shopping-cart').classList.remove('hidden');
    document.getElementById('product-catalog').classList.remove('hidden');
  });
}

function initializePage() {
  renderProducts();
  setupEventListeners();
  loadCartFromLocalStorage();
}

document.addEventListener('DOMContentLoaded', initializePage);
