const API_BASE = "http://localhost:5000/api";

const API = {
  products: `${API_BASE}/products`,
  customers: `${API_BASE}/customers`,
  orders: `${API_BASE}/orders`,
  categories: `${API_BASE}/categories`,
  suppliers: `${API_BASE}/suppliers`
};

let products = [];
let customers = [];
let orders = [];
let categories = [];
let suppliers = [];
let cart = [];
let activeCategory = "All";
let searchTerm = "";

const categoryVisuals = {
  "Dairy": ["🥛", "#edf5f0"],
  "Fruits": ["🍎", "#fff0e9"],
  "Vegetables": ["🥦", "#edf5e9"],
  "Staples": ["🌾", "#f8f1df"],
  "Snacks": ["🍿", "#fff1e7"],
  "Beverages": ["🧃", "#edf2fb"],
  "Personal Care": ["🧴", "#f3effb"],
  "Household": ["🧽", "#eef3f4"],
  "Packaged Food": ["🥫", "#fbf1e8"]
};

const productVisuals = {
  "milk":"🥛","butter":"🧈","curd":"🥣","cheese":"🧀","paneer":"🧀",
  "atta":"🌾","rice":"🍚","salt":"🧂","oil":"🫗","dal":"🫘","sugar":"🍬",
  "noodles":"🍜","kurkure":"🥨","biscuits":"🍪","bhujia":"🥜","chocolate":"🍫",
  "onion":"🧅","tomato":"🍅","potato":"🥔","carrot":"🥕","spinach":"🥬",
  "banana":"🍌","apple":"🍎","orange":"🍊","grapes":"🍇","watermelon":"🍉",
  "coca-cola":"🥤","juice":"🧃","water":"💧","coffee":"☕","tea":"🍵",
  "soap":"🧼","colgate":"🪥","shampoo":"🧴","lotion":"🧴","handwash":"🧴",
  "vim":"🧽","surf":"🫧","lizol":"🧹","harpic":"🧴","good knight":"🦟",
  "jam":"🍓","corn flakes":"🥣","dosa":"🥞","yippee":"🍜","ketchup":"🍅"
};

const categoryAliases = {
  "Fruits & Vegetables": ["Fruits", "Vegetables"],
  "Rice, Atta & Pulses": ["Staples"],
  "Dairy & Bakery": ["Dairy"],
  "Snacks & Chocolates": ["Snacks"],
  "Packaged Foods": ["Packaged Food"],
  "Cleaning & Household": ["Household"]
};

function safe(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"
  })[char]);
}

function money(value) {
  return "₹" + Number(value || 0).toLocaleString("en-IN");
}

function getProductEmoji(product) {
  const name = String(product.name || "").toLowerCase();
  const match = Object.keys(productVisuals).find(key => name.includes(key));
  if (match) return productVisuals[match];
  return (categoryVisuals[product.category] || ["🛒"])[0];
}

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("show"), 2400);
}

function showSection(sectionId) {
  document.querySelectorAll(".store-section").forEach(section => {
    section.classList.toggle("hidden", section.id !== sectionId);
  });

  document.querySelectorAll(".nav-link").forEach(link => {
    link.classList.toggle("active", link.dataset.section === sectionId);
  });

  const names = {
    dashboard: "Overview", products: "Products", categories: "Categories",
    customers: "Customers", orders: "Orders", suppliers: "Suppliers", cart: "My Cart"
  };
  document.getElementById("pageTitle").textContent = names[sectionId] || "Store";

  if (sectionId === "products") renderProducts();
  if (sectionId === "cart") renderCart();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

async function fetchCollection(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Request failed: ${response.status}`);
  return response.json();
}

async function loadStoreData() {
  const results = await Promise.allSettled([
    fetchCollection(API.products),
    fetchCollection(API.customers),
    fetchCollection(API.orders),
    fetchCollection(API.categories),
    fetchCollection(API.suppliers)
  ]);

  const keys = ["products", "customers", "orders", "categories", "suppliers"];
  results.forEach((result, index) => {
    if (result.status === "fulfilled") {
      window[keys[index]] = Array.isArray(result.value) ? result.value : [];
    } else {
      console.error(`Could not load ${keys[index]}:`, result.reason);
      window[keys[index]] = [];
    }
  });

  products = window.products;
  customers = window.customers;
  orders = window.orders;
  categories = window.categories;
  suppliers = window.suppliers;

  updateDashboard();
  renderHomeCategories();
  renderFeaturedProducts();
  renderProductFilters();
  renderProducts();
  renderCategories();
  renderCustomers();
  renderOrders();
  renderSuppliers();
  populateCustomerSelect();

  const failed = results.filter(result => result.status === "rejected").length;
  if (failed) {
    showToast("Some data could not load. Check that your backend is running.");
  }
}

function updateDashboard() {
  document.getElementById("statProducts").textContent = products.length;
  document.getElementById("statCustomers").textContent = customers.length;
  document.getElementById("statOrders").textContent = orders.length;
  document.getElementById("statCategories").textContent = categories.length;
}

function renderHomeCategories() {
  const target = document.getElementById("homeCategories");
  target.innerHTML = categories.slice(0, 8).map(category => {
    const visual = categoryVisuals[category.categoryName] || ["🛒"];
    return `
      <button class="category-card" onclick="filterByCategory('${safe(category.categoryName)}')">
        <span class="category-emoji" style="background:${visual[1] || '#f1f6ef'}">${visual[0]}</span>
        <span><strong>${safe(category.categoryName)}</strong><small>${safe(category.description || "Explore products")}</small></span>
        <span class="category-arrow">›</span>
      </button>`;
  }).join("") || emptyMessage("No categories found", "Your Categories collection is empty.");
}

function renderCategories() {
  const target = document.getElementById("categoryList");
  target.innerHTML = categories.map(category => {
    const visual = categoryVisuals[category.categoryName] || ["🛒"];
    const productsInCategory = Array.isArray(category.products) ? category.products : [];
    return `
      <button class="category-card" onclick="filterByCategory('${safe(category.categoryName)}')">
        <span class="category-emoji" style="background:${visual[1] || '#f1f6ef'}">${visual[0]}</span>
        <span><strong>${safe(category.categoryName)}</strong>
          <small>${safe(category.description || "")}</small>
          <small>${productsInCategory.length} example items · Aisle ${safe(category.details?.aisle || "—")}</small>
        </span><span class="category-arrow">→</span>
      </button>`;
  }).join("") || emptyMessage("No categories found", "Add categories to your database to see them here.");
}

function renderProductFilters() {
  const target = document.getElementById("productFilters");
  const categoryNames = categories.map(item => item.categoryName);
  const productCategoryNames = products.map(item => item.category).filter(Boolean);
  const names = ["All", ...new Set([...categoryNames, ...productCategoryNames])];
  target.innerHTML = names.map(name => `
    <button class="filter-chip ${activeCategory === name ? "active" : ""}" onclick="setCategoryFilter('${safe(name)}')">${safe(name)}</button>
  `).join("");
}

function setCategoryFilter(name) {
  activeCategory = name;
  renderProductFilters();
  renderProducts();
}

function filterByCategory(categoryName) {
  activeCategory = categoryName;
  renderProductFilters();
  showSection("products");
  renderProducts();
}

function getFilteredProducts() {
  let result = [...products];

  if (activeCategory !== "All") {
    const actualCategories = categoryAliases[activeCategory] || [activeCategory];
    result = result.filter(product => actualCategories.includes(product.category));
  }

  if (searchTerm.trim()) {
    const term = searchTerm.trim().toLowerCase();
    result = result.filter(product =>
      [product.name, product.brand, product.category, product.sku]
        .some(value => String(value || "").toLowerCase().includes(term))
    );
  }

  const sort = document.getElementById("sortProducts")?.value || "default";
  if (sort === "price-low") result.sort((a,b) => Number(a.price) - Number(b.price));
  if (sort === "price-high") result.sort((a,b) => Number(b.price) - Number(a.price));
  if (sort === "name") result.sort((a,b) => String(a.name).localeCompare(String(b.name)));
  return result;
}

function productCard(product) {
  const emoji = getProductEmoji(product);
  const stock = Number(product.stock || 0);
  const available = product.isAvailable !== false && stock > 0;
  return `
    <article class="product-card">
      <div class="product-visual">
        <span class="product-tag">${safe(product.category || "Grocery")}</span>
        <span>${emoji}</span>
      </div>
      <div class="product-category">${safe(product.sku || "FRESHMART ITEM")}</div>
      <h3 title="${safe(product.name)}">${safe(product.name)}</h3>
      <div class="product-brand">${safe(product.brand || product.unit || "Everyday essential")}</div>
      <div class="product-bottom">
        <div class="product-price">${money(product.price)} <small>/ ${safe(product.unit || "item")}</small></div>
        <button class="add-button" ${available ? "" : "disabled"} onclick="addToCart('${safe(product._id)}')" aria-label="Add ${safe(product.name)} to cart">${available ? "+" : "–"}</button>
      </div>
      <div class="stock-note ${stock > 0 && stock < 10 ? "low" : ""}">${available ? `${stock} in stock` : "Currently unavailable"}</div>
    </article>`;
}

function renderProducts() {
  const target = document.getElementById("productList");
  if (!target) return;
  const list = getFilteredProducts();
  document.getElementById("productResultCount").textContent = `${list.length} products`;
  target.innerHTML = list.map(productCard).join("") ||
    emptyMessage("No products found", "Try another search or choose a different category.");
}

function renderFeaturedProducts() {
  const target = document.getElementById("featuredProducts");
  const featured = [...products].filter(item => item.isAvailable !== false && Number(item.stock) > 0).slice(0, 4);
  target.innerHTML = featured.map(productCard).join("") ||
    emptyMessage("Products will appear here", "Check your Products collection and backend connection.");
}

function renderCustomers() {
  document.getElementById("customerCount").textContent = `${customers.length} customers`;
  document.getElementById("customerList").innerHTML = customers.map(customer => {
    const address = customer.address || {};
    const initials = String(customer.name || "C").split(" ").map(part => part[0]).slice(0,2).join("").toUpperCase();
    const tags = Array.isArray(customer.preferredCategories) ? customer.preferredCategories : [];
    return `
      <article class="person-card">
        <div class="person-top"><div class="avatar">${safe(initials)}</div><div><h3>${safe(customer.name)}</h3><div class="person-id">${safe(customer.customerId || "Customer")}</div></div></div>
        <div class="person-detail"><div><span>✉</span>${safe(customer.email || "No email")}</div>
          <div><span>☎</span>${safe(customer.phone || "No phone")}</div>
          <div><span>⌖</span>${safe([address.area, address.city, address.pincode].filter(Boolean).join(", ") || "Address not provided")}</div>
        </div>
        ${tags.length ? `<div class="tag-list">${tags.map(tag => `<span class="mini-tag">${safe(tag)}</span>`).join("")}</div>` : ""}
      </article>`;
  }).join("") || emptyMessage("No customers found", "Your Customers collection is empty.");
}

function renderOrders() {
  document.getElementById("orderCount").textContent = `${orders.length} orders`;
  document.getElementById("orderList").innerHTML = orders.map(order => {
    const items = Array.isArray(order.products) ? order.products : [];
    const itemText = items.map(item => `${item.productName} × ${item.quantity}`).join(", ");
    const status = String(order.paymentStatus || "Pending").toLowerCase();
    return `<tr>
      <td><strong class="order-id">${safe(order.orderId || "—")}</strong></td>
      <td><strong>${safe(order.customer?.name || order.customerId || "Customer")}</strong><br>${safe(order.customer?.city || "")}</td>
      <td class="items-cell">${safe(itemText || "No items")}</td>
      <td>${safe(order.orderDate || "—")}</td>
      <td><strong>${money(order.totalAmount)}</strong></td>
      <td><span class="status ${status === "paid" ? "paid" : "pending"}">${safe(order.paymentStatus || "Pending")}</span></td>
    </tr>`;
  }).join("") || `<tr><td colspan="6">${emptyMessage("No orders found", "Your Orders collection is empty.")}</td></tr>`;
}

function renderSuppliers() {
  document.getElementById("supplierCount").textContent = `${suppliers.length} suppliers`;
  document.getElementById("supplierList").innerHTML = suppliers.map(supplier => {
    const address = supplier.address || {};
    const items = Array.isArray(supplier.suppliedProducts) ? supplier.suppliedProducts : [];
    const initials = String(supplier.name || "S").split(" ").map(part => part[0]).slice(0,2).join("").toUpperCase();
    return `
      <article class="person-card">
        <div class="person-top"><div class="avatar">${safe(initials)}</div><div><h3>${safe(supplier.name)}</h3><div class="person-id">${safe(supplier.supplierId || "Supplier")}</div></div></div>
        <div class="person-detail"><div><span>✉</span>${safe(supplier.email || "No email")}</div>
          <div><span>☎</span>${safe(supplier.phone || "No phone")}</div>
          <div><span>⌖</span>${safe([address.area, address.city].filter(Boolean).join(", ") || "Address not provided")}</div>
        </div>
        ${items.length ? `<div class="tag-list">${items.map(item => `<span class="mini-tag">${safe(item)}</span>`).join("")}</div>` : ""}
      </article>`;
  }).join("") || emptyMessage("No suppliers found", "Your Suppliers collection is empty.");
}

function emptyMessage(title, message) {
  return `<div class="empty-state"><div class="empty-icon">🛒</div><h3>${safe(title)}</h3><p>${safe(message)}</p></div>`;
}

function addToCart(productId) {
  const product = products.find(item => item._id === productId);
  if (!product) return;
  if (product.isAvailable === false || Number(product.stock) <= 0) {
    showToast("This product is currently unavailable.");
    return;
  }
  const existing = cart.find(item => item._id === productId);
  if (existing) {
    if (existing.quantity >= Number(product.stock)) {
      showToast("You have reached the available stock quantity.");
      return;
    }
    existing.quantity += 1;
  } else {
    cart.push({ _id: product._id, name: product.name, price: Number(product.price), unit: product.unit, category: product.category, quantity: 1 });
  }
  updateCartCount();
  renderCart();
  showToast(`${product.name} added to your cart.`);
}

function updateCartCount() {
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  document.getElementById("cartCount").textContent = count;
  document.getElementById("summaryItems").textContent = count;
  document.getElementById("checkoutButton").disabled = cart.length === 0;
}

function changeQuantity(productId, amount) {
  const item = cart.find(entry => entry._id === productId);
  const product = products.find(entry => entry._id === productId);
  if (!item) return;
  const next = item.quantity + amount;
  if (next <= 0) {
    cart = cart.filter(entry => entry._id !== productId);
  } else if (product && next <= Number(product.stock)) {
    item.quantity = next;
  } else {
    showToast("That is more than the available stock.");
  }
  updateCartCount();
  renderCart();
}

function removeFromCart(productId) {
  cart = cart.filter(item => item._id !== productId);
  updateCartCount();
  renderCart();
  showToast("Item removed from cart.");
}

function renderCart() {
  const target = document.getElementById("cartItems");
  if (!target) return;
  if (!cart.length) {
    target.innerHTML = emptyMessage("Your cart is empty", "Explore the products and add something you love.");
  } else {
    target.innerHTML = cart.map(item => `
      <article class="cart-item">
        <div class="cart-item-emoji">${getProductEmoji(item)}</div>
        <div><h3>${safe(item.name)}</h3><p>${safe(item.category)} · ${money(item.price)} / ${safe(item.unit || "item")}</p></div>
        <div class="quantity-control">
          <button onclick="changeQuantity('${safe(item._id)}', -1)" aria-label="Decrease quantity">−</button>
          <span>${item.quantity}</span>
          <button onclick="changeQuantity('${safe(item._id)}', 1)" aria-label="Increase quantity">+</button>
        </div>
        <div class="cart-item-price">${money(item.price * item.quantity)}<button class="remove-item" onclick="removeFromCart('${safe(item._id)}')" aria-label="Remove item">×</button></div>
      </article>`).join("");
  }
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  document.getElementById("cartSubtotal").textContent = money(total);
  document.getElementById("cartTotal").textContent = money(total);
  updateCartCount();
}

function populateCustomerSelect() {
  const select = document.getElementById("checkoutCustomer");
  select.innerHTML = `<option value="">Select a customer</option>` + customers.map(customer =>
    `<option value="${safe(customer.customerId)}">${safe(customer.name)} (${safe(customer.customerId)})</option>`
  ).join("");
}

async function checkout() {
  const message = document.getElementById("checkoutMessage");
  const customerId = document.getElementById("checkoutCustomer").value;
  if (!cart.length) {
    message.textContent = "Add at least one product before placing an order.";
    return;
  }
  if (!customerId) {
    message.textContent = "Please select a customer.";
    return;
  }

  const customer = customers.find(item => item.customerId === customerId);
  if (!customer) {
    message.textContent = "Customer not found. Refresh the page and try again.";
    return;
  }

  const totalAmount = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const orderPayload = {
    orderId: `ORD${Date.now().toString().slice(-8)}`,
    customerId: customer.customerId,
    customer: { name: customer.name, city: customer.address?.city || "Bangalore" },
    products: cart.map(item => ({
      productName: item.name,
      quantity: item.quantity,
      price: item.price
    })),
    totalAmount,
    orderDate: new Date().toISOString().slice(0, 10),
    paymentStatus: "Pending"
  };

  const button = document.getElementById("checkoutButton");
  button.disabled = true;
  button.textContent = "Placing order...";
  message.textContent = "";

  try {
    const response = await fetch(API.orders, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(orderPayload)
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(result.message || result.error || "Could not save order.");

    cart = [];
    updateCartCount();
    renderCart();
    await refreshOrders();
    message.textContent = `Order ${orderPayload.orderId} placed and saved successfully!`;
    showToast("Your order has been saved.");
  } catch (error) {
    console.error("Checkout error:", error);
    message.textContent = `Order could not be saved: ${error.message}. Check your Order model and backend terminal.`;
  } finally {
    button.innerHTML = 'Place order <span>→</span>';
    button.disabled = cart.length === 0;
  }
}

async function refreshOrders() {
  try {
    orders = await fetchCollection(API.orders);
    renderOrders();
    updateDashboard();
  } catch (error) {
    console.error("Could not refresh orders:", error);
  }
}

document.getElementById("searchInput").addEventListener("input", event => {
  searchTerm = event.target.value;
  activeCategory = "All";
  renderProductFilters();
  renderProducts();
  if (searchTerm.trim()) showSection("products");
});

document.getElementById("sortProducts").addEventListener("change", renderProducts);

loadStoreData().catch(error => {
  console.error(error);
  showToast("Could not connect to the backend. Start your server on port 5000.");
});

updateCartCount();
