const SUPABASE_URL = "https://qonnqquiivsfnhyyszxa.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFvbm5xcXVpaXZzZm5oeXlzenhhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODY2MjcxNzksImV4cCI6MjEwMjIwMzE3OX0.n35gnKjAXOWYTu8hB0vtv73qAR7xCIRvk8HmCtx2hZw";

const db = window.supabase ? supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;

const defaultProducts = [
  { id: 1, name: "Paracetamol", price: 9.99, category: "Paracetamol", desc: "Lorem, ipsum dolor sit amet consectetur adipisicing elit. Neque sed doloribus ad, illum nisi nesciunt facere architecto rem dignissimos accusantium expedita eum perferendis voluptates eos cum fugit iure inventore unde." },
  { id: 2, name: "zakaria", price: 18.50, category: "zakaria", desc: "Lorem, ipsum dolor sit amet consectetur adipisicing elit. Neque sed doloribus ad, illum nisi nesciunt facere architecto rem dignissimos accusantium expedita eum perferendis voluptates eos cum fugit iure inventore unde." },
  { id: 3, name: "panadol", price: 15.00, category: "panadol", desc: "Lorem, ipsum dolor sit amet consectetur adipisicing elit. Neque sed doloribus ad, illum nisi nesciunt facere architecto rem dignissimos accusantium expedita eum perferendis voluptates eos cum fugit iure inventore unde." },
  { id: 4, name: "imexhausted", price: 24.99, category: "vitamins", desc: "Lorem, ipsum dolor sit amet consectetur adipisicing elit. Neque sed doloribus ad, illum nisi nesciunt facere architecto rem dignissimos accusantium expedita eum perferendis voluptates eos cum fugit iure inventore unde." },
  { id: 5, name: "imbored", price: 49.99, category: "vitamins", desc: "Lorem, ipsum dolor sit amet consectetur adipisicing elit. Neque sed doloribus ad, illum nisi nesciunt facere architecto rem dignissimos accusantium expedita eum perferendis voluptates eos cum fugit iure inventore unde." },
  { id: 6, name: "honey", price: 12.00, category: "vitamins", desc: "Lorem, ipsum dolor sit amet consectetur adipisicing elit. Neque sed doloribus ad, illum nisi nesciunt facere architecto rem dignissimos accusantium expedita eum perferendis voluptates eos cum fugit iure inventore unde." },
  { id: 7, name: "banana", price: 22.50, category: "vitamins", desc: "Lorem, ipsum dolor sit amet consectetur adipisicing elit. Neque sed doloribus ad, illum nisi nesciunt facere architecto rem dignissimos accusantium expedita eum perferendis voluptates eos cum fugit iure inventore unde." },
  { id: 8, name: "water", price: 4.99, category: "vitamins", desc: "Lorem, ipsum dolor sit amet consectetur adipisicing elit. Neque sed doloribus ad, illum nisi nesciunt facere architecto rem dignissimos accusantium expedita eum perferendis voluptates eos cum fugit iure inventore unde." },
  { id: 9, name: "tomato", price: 21.00, category: "Vitamins", desc: "Lorem, ipsum dolor sit amet consectetur adipisicing elit. Neque sed doloribus ad, illum nisi nesciunt facere architecto rem dignissimos accusantium expedita eum perferendis voluptates eos cum fugit iure inventore unde." },
  { id: 10, name: "potato", price: 13.50, category: "Vitamins", desc: "Lorem, ipsum dolor sit amet consectetur adipisicing elit. Neque sed doloribus ad, illum nisi nesciunt facere architecto rem dignissimos accusantium expedita eum perferendis voluptates eos cum fugit iure inventore unde." }
];

let currentUser = null;
let currentUserProfile = null;

const elements = {
  navLinks: document.querySelectorAll(".nav-link"),
  views: document.querySelectorAll(".view"),
  productGrid: document.getElementById("product-grid"),
  cartCount: document.getElementById("cart-count"),
  cartTableBody: document.getElementById("cart-table-body"),
  cartTotalVal: document.getElementById("cart-total-val"),
  btnCheckout: document.getElementById("btn-checkout"),
  appointmentForm: document.getElementById("appointment-form"),
  userAppointmentsBody: document.getElementById("user-appointments-body"),
  loginForm: document.getElementById("login-form"),
  registerForm: document.getElementById("register-form"),
  loginContainer: document.getElementById("login-container"),
  registerContainer: document.getElementById("register-container"),
  profileContainer: document.getElementById("profile-container"),
  profileName: document.getElementById("profile-name"),
  profileEmail: document.getElementById("profile-email"),
  btnLogout: document.getElementById("btn-logout"),
  adminAppointmentsBody: document.getElementById("admin-appointments-body"),
  adminUsersBody: document.getElementById("admin-users-body"),
  navAdmin: document.getElementById("nav-admin"),
  navAuth: document.getElementById("nav-auth")
};

async function initSession() {
  if (db) {
    try {
      const { data: { session } } = await db.auth.getSession();
      if (session) {
        currentUser = session.user;
        await fetchUserProfile();
      }
    } catch (e) {
      console.warn("Supabase session check failed, running locally:", e);
    }
  }
  renderNav();
  await renderProducts();
}

async function fetchUserProfile() {
  if (!currentUser || !db) return;
  const { data } = await db.from("profiles").select("*").eq("id", currentUser.id).single();
  if (data) currentUserProfile = data;
}

const banana = querySelector(".banana");


function navigateTo(viewId) {
  elements.views.forEach(v => v.classList.remove("active"));
  elements.navLinks.forEach(n => n.classList.remove("active"));

  const targetView = document.getElementById("view-" + viewId);
  const targetNav = document.querySelector(`.nav-link[data-view="${viewId}"]`);

  if (targetView === "view-store") banana.classList.toggle("active");

  if (targetView) targetView.classList.add("active");
  if (targetNav) targetNav.classList.add("active");

  if (viewId === "cart") renderCart();
  if (viewId === "appointments") renderAppointments();
  if (viewId === "admin") renderAdmin();
  if (viewId === "auth") renderAuth();
}

function renderNav() {
  if (currentUserProfile && currentUserProfile.role === "admin") {
    elements.navAdmin.style.display = "inline-block";
  } else {
    elements.navAdmin.style.display = "none";
  }

  if (currentUser) {
    elements.navAuth.textContent = "Account";
  } else {
    elements.navAuth.textContent = "Login";
  }

  updateCartBadge();
}

async function renderProducts() {
  let products = null;

  if (db) {
    try {
      const { data, error } = await db.from("products").select("*");
      if (!error && data && data.length > 0) {
        products = data;
      }
    } catch (e) {
      console.warn("Could not fetch from Supabase, using default products:", e);
    }
  }

  if (!products || products.length === 0) {
    products = defaultProducts;
  }

  elements.productGrid.innerHTML = products.map(p => `
    <div class="card">
      <div>
        <div class="card-category">${p.category}</div>
        <div class="card-title">${p.name}</div>
        <div class="card-desc">${p.desc}</div>
      </div>
      <div class="card-footer">
        <div class="price">$${parseFloat(p.price).toFixed(2)}</div>
        <button class="btn" data-action="add-cart" data-id="${p.id}">Add to Cart</button>
      </div>
    </div>
  `).join("");
}

async function updateCartBadge() {
  if (!currentUser || !db) {
    elements.cartCount.textContent = "0";
    return;
  }
  const { data: cart } = await db.from("carts").select("qty").eq("user_id", currentUser.id);
  const count = cart ? cart.reduce((sum, item) => sum + item.qty, 0) : 0;
  elements.cartCount.textContent = count;
}

async function addToCart(productId) {
  if (!currentUser || !db) {
    alert("Please log in or register an account first!");
    navigateTo("auth");
    return;
  }

  const { data: existing } = await db.from("carts")
    .select("*")
    .eq("user_id", currentUser.id)
    .eq("product_id", productId)
    .maybeSingle();

  if (existing) {
    await db.from("carts").update({ qty: existing.qty + 1 }).eq("id", existing.id);
  } else {
    await db.from("carts").insert([{ user_id: currentUser.id, product_id: productId, qty: 1 }]);
  }

  updateCartBadge();
  alert("Product added to cart!");
}

async function renderCart() {
  if (!currentUser || !db) {
    elements.cartTableBody.innerHTML = `<tr><td colspan="5" style="text-align:center;">Please log in to view your cart.</td></tr>`;
    elements.cartTotalVal.textContent = "0.00";
    return;
  }

  const { data: cartItems } = await db.from("carts").select("*, products(*)").eq("user_id", currentUser.id);
  let total = 0;

  if (!cartItems || cartItems.length === 0) {
    elements.cartTableBody.innerHTML = `<tr><td colspan="5" style="text-align:center;">Your cart is empty.</td></tr>`;
    elements.cartTotalVal.textContent = "0.00";
    return;
  }

  elements.cartTableBody.innerHTML = cartItems.map(item => {
    const product = item.products || defaultProducts.find(p => p.id === item.product_id);
    if (!product) return "";
    const subtotal = product.price * item.qty;
    total += subtotal;
    return `
      <tr>
        <td><strong>${product.name}</strong></td>
        <td>$${parseFloat(product.price).toFixed(2)}</td>
        <td>${item.qty}</td>
        <td>$${subtotal.toFixed(2)}</td>
        <td>
          <button class="btn btn-danger" data-action="remove-cart" data-id="${item.id}">Remove</button>
        </td>
      </tr>
    `;
  }).join("");

  elements.cartTotalVal.textContent = total.toFixed(2);
}

async function renderAppointments() {
  if (!currentUser || !db) {
    elements.userAppointmentsBody.innerHTML = `<tr><td colspan="4" style="text-align:center;">Please log in to view your appointments.</td></tr>`;
    return;
  }

  const { data: userApps } = await db.from("appointments").select("*").eq("user_id", currentUser.id);

  if (!userApps || userApps.length === 0) {
    elements.userAppointmentsBody.innerHTML = `<tr><td colspan="4" style="text-align:center;">No booked appointments found.</td></tr>`;
    return;
  }

  elements.userAppointmentsBody.innerHTML = userApps.map(a => `
    <tr>
      <td>${a.service}</td>
      <td>${a.date}</td>
      <td>${a.time}</td>
      <td><span class="badge badge-user">Confirmed</span></td>
    </tr>
  `).join("");
}

function renderAuth() {
  if (currentUser) {
    elements.loginContainer.style.display = "none";
    elements.registerContainer.style.display = "none";
    elements.profileContainer.style.display = "block";
    elements.profileName.textContent = currentUserProfile ? currentUserProfile.name : "User";
    elements.profileEmail.textContent = currentUser.email + (currentUserProfile ? " (" + currentUserProfile.role + ")" : "");
  } else {
    elements.loginContainer.style.display = "block";
    elements.registerContainer.style.display = "none";
    elements.profileContainer.style.display = "none";
  }
}

async function renderAdmin() {
  if (!currentUserProfile || currentUserProfile.role !== "admin" || !db) {
    elements.adminAppointmentsBody.innerHTML = `<tr><td colspan="4" style="text-align:center;">Access Denied. Admin privileges required.</td></tr>`;
    elements.adminUsersBody.innerHTML = `<tr><td colspan="3" style="text-align:center;">Access Denied. Admin privileges required.</td></tr>`;
    return;
  }

  const { data: appointments } = await db.from("appointments").select("*");
  const { data: users } = await db.from("profiles").select("*");

  elements.adminAppointmentsBody.innerHTML = (appointments && appointments.length) ? appointments.map(a => `
    <tr>
      <td>${a.user_name} (${a.user_email})</td>
      <td>${a.service}</td>
      <td>${a.date}</td>
      <td>${a.time}</td>
    </tr>
  `).join("") : `<tr><td colspan="4" style="text-align:center;">No consultations scheduled.</td></tr>`;

  elements.adminUsersBody.innerHTML = (users && users.length) ? users.map(u => `
    <tr>
      <td>${u.name}</td>
      <td>${u.email}</td>
      <td><span class="badge ${u.role === "admin" ? "badge-admin" : "badge-user"}">${u.role}</span></td>
    </tr>
  `).join("") : `<tr><td colspan="3" style="text-align:center;">No users found.</td></tr>`;
}


document.addEventListener("click", async (e) => {
  const target = e.target;


  if (target.dataset.view) {
    navigateTo(target.dataset.view);
  }

  if (target.dataset.action === "add-cart") {
    await addToCart(parseInt(target.dataset.id));
  }

  if (target.dataset.action === "remove-cart") {
    const cartId = parseInt(target.dataset.id);
    if (db) await db.from("carts").delete().eq("id", cartId);
    renderCart();
    updateCartBadge();
  }
});

document.getElementById("toggle-to-register").addEventListener("click", () => {
  elements.loginContainer.style.display = "none";
  elements.registerContainer.style.display = "block";
});

document.getElementById("toggle-to-login").addEventListener("click", () => {
  elements.registerContainer.style.display = "none";
  elements.loginContainer.style.display = "block";
});

elements.loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const email = document.getElementById("login-email").value;
  const password = document.getElementById("login-password").value;

  if (!db) return;

  const { data, error } = await db.auth.signInWithPassword({ email, password });

  if (error) {
    alert(error.message);
  } else {
    currentUser = data.user;
    await fetchUserProfile();
    renderNav();
    renderAuth();
    alert("Welcome back!");
  }
});

elements.registerForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const name = document.getElementById("reg-name").value;
  const email = document.getElementById("reg-email").value;
  const password = document.getElementById("reg-password").value;
  const role = document.getElementById("reg-role").value;

  if (!db) return;

  const { data, error } = await db.auth.signUp({ email, password });

  if (error) {
    alert(error.message);
    return;
  }

  if (data.user) {
    await db.from("profiles").insert([{ id: data.user.id, name, email, role }]);
    currentUser = data.user;
    await fetchUserProfile();
    renderNav();
    renderAuth();
    alert("Account created successfully!");
  }
});

elements.btnLogout.addEventListener("click", async () => {
  if (db) await db.auth.signOut();
  currentUser = null;
  currentUserProfile = null;
  renderNav();
  renderAuth();
  navigateTo("store");
});

elements.appointmentForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!currentUser || !db) {
    alert("Please log in or create an account to book an appointment.");
    navigateTo("auth");
    return;
  }

  const service = document.getElementById("app-service").value;
  const date = document.getElementById("app-date").value;
  const time = document.getElementById("app-time").value;

  const { error } = await db.from("appointments").insert([{
    user_id: currentUser.id,
    user_name: currentUserProfile ? currentUserProfile.name : "Customer",
    user_email: currentUser.email,
    service,
    date,
    time
  }]);

  if (error) {
    alert(error.message);
  } else {
    alert("Appointment booked successfully!");
    elements.appointmentForm.reset();
    renderAppointments();
  }
});

elements.btnCheckout.addEventListener("click", async () => {
  if (!currentUser || !db) return;
  await db.from("carts").delete().eq("user_id", currentUser.id);
  renderCart();
  updateCartBadge();
  alert("Thank you for your order! Your medication will be prepared shortly.");
});

document.getElementById("btn-reset-db").addEventListener("click", async () => {
  const confirmed = confirm("Are you sure you want to sign out and clear active session data?");
  if (confirmed) {
    if (db) await db.auth.signOut();
    localStorage.clear();
    location.reload();
  }
});

initSession();