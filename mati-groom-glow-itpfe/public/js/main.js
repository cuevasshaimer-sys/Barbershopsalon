import { Model } from "./model.js";
import { Controller } from "./controller.js";
import { HomeView } from "./views/HomeView.js";
import { ShopView } from "./views/ShopView.js";
import { ShopDetailsView } from "./views/ShopDetailsView.js";
import { ShopFormView } from "./views/ShopFormView.js";
import { LoginView } from "./views/LoginView.js";
import { RegisterView } from "./views/RegisterView.js";
import { DashboardView } from "./views/DashboardView.js";
import { AdminView } from "./views/AdminView.js";
import { ProfileView } from "./views/ProfileView.js";

const model = new Model();
const controller = new Controller(model);
const page = document.body.dataset.page;
const app = document.querySelector("#app");

function nav() {
  const header = document.createElement("header");
  header.id = "top";
  header.innerHTML = `<nav class="navbar" aria-label="Main navigation"><div class="container nav-inner"><a class="brand" href="index.html"><span class="brand-mark">M</span><span>Mati Groom & Glow</span></a><button class="nav-toggle" type="button" aria-label="Toggle navigation" aria-controls="main-navigation" aria-expanded="false">☰</button><div class="nav-links" id="main-navigation"><a href="index.html">Home</a><a href="shops.html">Find a shop</a><a class="nav-account" id="dashboard-link" href="login.html">Sign in</a><a class="nav-join" id="register-link" href="register.html">Create account</a><button class="nav-logout" id="logout-button" type="button" hidden>Sign out</button></div></div></nav>`;
  document.body.prepend(header);
  const toggle = header.querySelector(".nav-toggle");
  toggle.addEventListener("click", () => {
    const isOpen = header.querySelector(".nav-links").classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(isOpen));
  });
  header.querySelector("#logout-button").addEventListener("click", async (event) => {
    const button = event.currentTarget;
    button.disabled = true;
    try {
      await model.logout();
      location.href = "index.html";
    } catch (error) {
      window.alert(`Unable to sign out: ${error.message}`);
      button.disabled = false;
    }
  });
}

function footer() {
  const footer = document.createElement("footer");
  footer.className = "footer";
  footer.innerHTML = `<div class="container footer-container"><div class="footer-grid">
    <section class="footer-about"><a class="footer-brand-lockup" href="index.html"><span class="footer-brand-mark">M<span>G</span></span><span class="footer-brand">Mati Groom & Glow<small>LOCAL GROOMING DIRECTORY</small></span></a><p>Find a barber or salon that fits your day. Explore local services and current chair availability around Mati City.</p><div class="footer-location"><span aria-hidden="true">⌖</span> Mati City, Davao Oriental</div></section>
    <nav class="footer-column" aria-label="Explore"><h2>Explore</h2><a href="shops.html">Shop locator</a><a href="shops.html?category=Barbershop">Barbershops</a><a href="shops.html?category=Salon">Salons</a></nav>
    <nav class="footer-column" aria-label="For shop owners"><h2>For shop owners</h2><a href="register.html?role=owner">List your business</a><a href="owner-dashboard.html">Owner dashboard</a><a href="login.html">Sign in</a></nav>
    <nav class="footer-column" aria-label="Your account"><h2>Your account</h2><a href="register.html">Create an account</a><a href="customer-dashboard.html">Customer dashboard</a><a href="admin-dashboard.html">Administrator</a></nav>
  </div><div class="footer-bottom"><span>© ${new Date().getFullYear()} Mati Groom & Glow</span><span>Local listings are reviewed before appearing in the directory.</span><a href="#top">Back to top ↑</a></div></div>`;
  document.body.append(footer);
}

function bindPasswordToggles(view) {
  view.addHandler("click", ".password-toggle", (event, button) => {
    const input = view.root.querySelector(`#${button.dataset.passwordTarget}`);
    if (!input) throw new Error("The password field could not be found.");
    const showPassword = input.type === "password";
    input.type = showPassword ? "text" : "password";
    button.textContent = showPassword ? "Hide" : "Show";
    button.setAttribute("aria-label", `${showPassword ? "Hide" : "Show"} password`);
    button.setAttribute("aria-pressed", String(showPassword));
  });
}

function showFeedback(element, message, type) {
  element.textContent = message;
  element.className = `alert alert-${type}`;
}

nav(); footer();

async function start() {
  await controller.loadMe().catch((error) => {
    console.error("Could not retrieve the current account session.", error);
  });
  const dashboardLink = document.querySelector("#dashboard-link");
  if (model.state.user) {
    const destinations = { customer: "customer-dashboard.html", owner: "owner-dashboard.html", admin: "admin-dashboard.html" };
    dashboardLink.textContent = "Dashboard";
    dashboardLink.href = destinations[model.state.user.role];
    document.querySelector("#register-link").hidden = true;
    document.querySelector("#logout-button").hidden = false;
    if (page === "login" && destinations[model.state.user.role]) {
      location.replace(destinations[model.state.user.role]);
      return;
    }
  }

  if (page === "home") {
    const view = new HomeView(app);
    model.subscribe((state) => view.render(state));
    view.render(model.state);
    try { await model.loadShops(); }
    catch (error) { view.renderError(`Unable to load local shops: ${error.message}`); }
    view.addHandler("submit", "#home-search", (event) => { event.preventDefault(); const search = new FormData(event.target).get("search"); location.href = `shops.html?search=${encodeURIComponent(search)}`; });
  } else if (page === "shops") {
    const view = new ShopView(app);
    model.subscribe((state) => view.render(state));
    const params = new URLSearchParams(location.search);
    const filters = {
      search: params.get("search") || "",
      category: params.get("category") || "",
      sort: params.get("sort") || "newest",
      availableOnly: params.get("availableOnly") || ""
    };
    model.state.shopFilters = filters;
    view.render(model.state);
    try { await model.loadShops(filters); }
    catch (error) { view.renderError(`Unable to load local shops: ${error.message}`); }
    const applyShopFilters = () => model.loadShops({
      search: document.querySelector("#shop-search").value.trim(),
      category: document.querySelector("#category-filter").value,
      sort: document.querySelector("#shop-sort").value,
      availableOnly: document.querySelector("#available-only").checked ? "1" : ""
    }).catch((error) => { document.querySelector("#shop-results")?.insertAdjacentHTML("afterbegin", `<div class="alert alert-error">${error.message}</div>`); });
    view.addHandler("submit", "#shop-search-form", (event) => { event.preventDefault(); applyShopFilters(); });
    view.addHandler("change", "#category-filter", applyShopFilters);
    view.addHandler("change", "#shop-sort", applyShopFilters);
    view.addHandler("change", "#available-only", applyShopFilters);
  } else if (page === "details") {
    const view = new ShopDetailsView(app);
    model.subscribe((state) => view.render(state));
    const id = new URLSearchParams(location.search).get("id");
    view.render(model.state);
    try { await model.loadShop(id); }
    catch (error) { view.renderError(`Unable to load shop details: ${error.message}`); }
    view.addHandler("submit", "#review-form", async (event) => {
      event.preventDefault();
      try { await controller.submitReview(id, event.target); event.target.reset(); await model.loadShop(id); }
      catch (error) { alert(error.message); }
    });
    view.addHandler("submit", "#home-service-form", async (event) => {
      event.preventDefault();
      const button = event.target.querySelector('button[type="submit"]');
      button.disabled = true;
      try {
        await controller.requestHomeService(id, event.target);
        showFeedback(document.querySelector("#home-service-message"), "Request sent. Check your dashboard for the shop’s response.", "success");
        event.target.reset();
      } catch (error) {
        showFeedback(document.querySelector("#home-service-message"), error.message, "error");
      } finally {
        button.disabled = false;
      }
    });
  } else if (page === "login") {
    const view = new LoginView(app);
    view.render();
    bindPasswordToggles(view);
    view.addHandler("submit", "#login-form", async (event) => {
      event.preventDefault();
      const button = document.querySelector("#login-button"); button.disabled = true; button.textContent = "Signing in...";
      try {
        await controller.login(event.target);
        const destinations = { customer: "customer-dashboard.html", owner: "owner-dashboard.html", admin: "admin-dashboard.html" };
        location.href = destinations[model.state.user.role];
      } catch (error) {
        showFeedback(document.querySelector("#login-message"), error.message, "error");
        button.disabled = false;
        button.textContent = "Sign in";
      }
    });
  } else if (page === "register") {
    const view = new RegisterView(app);
    view.render();
    bindPasswordToggles(view);
    view.addHandler("submit", "#register-form", async (event) => {
      event.preventDefault();
      const button = document.querySelector("#register-button");
      button.disabled = true;
      try {
        await controller.register(event.target);
        showFeedback(document.querySelector("#register-message"), "Account created. You can now sign in.", "success");
        button.textContent = "Account created";
        setTimeout(() => { location.href = "login.html"; }, 900);
      } catch (error) {
        showFeedback(document.querySelector("#register-message"), error.message, "error");
        button.disabled = false;
      }
    });
  } else if (page === "add-shop" || page === "edit-shop") {
    if (!model.state.user || !["owner","admin"].includes(model.state.user.role)) { location.href = "login.html"; return; }
    let existingShop = null;
    if (page === "edit-shop") {
      const id = new URLSearchParams(location.search).get("id");
      await model.loadOwnerShops();
      existingShop = model.state.ownerShops.find((shop) => String(shop.id) === String(id));
      if (!existingShop) { location.href = "owner-dashboard.html"; return; }
    }
    const view = new ShopFormView(app);
    view.render(existingShop);
    view.addHandler("submit", "#shop-form", async (event) => {
      event.preventDefault();
      try {
        const id = page === "edit-shop" ? new URLSearchParams(location.search).get("id") : null;
        await controller.saveShop(event.target, id);
        document.querySelector("#form-message").innerHTML = '<div class="alert alert-success">Your listing has been sent for administrator review.</div>';
      } catch (error) {
        document.querySelector("#form-message").innerHTML = `<div class="alert alert-error">${error.message}</div>`;
      }
    });
  } else if (page === "owner" || page === "customer") {
    if (!model.state.user) { location.href = "login.html"; return; }
    const dashboardLoads = page === "owner"
      ? [
          { label: "business listings", promise: model.loadOwnerShops() },
          { label: "home-service requests", promise: model.loadOwnerRequests() }
        ]
      : [
          { label: "approved shops", promise: model.loadShops() },
          { label: "home-service requests", promise: model.loadCustomerRequests() }
        ];
    const loadResults = await Promise.allSettled(dashboardLoads.map((item) => item.promise));
    const view = new DashboardView(app);
    model.subscribe((state) => view.render(state));
    view.render(model.state);
    loadResults.forEach((result, index) => {
      if (result.status === "rejected") {
        view.renderError(`Unable to load ${dashboardLoads[index].label}: ${result.reason.message}`);
      }
    });
    if (page === "owner") {
      view.addHandler("submit", ".availability-form", async (event, target) => {
        event.preventDefault();
        const message = target.querySelector(".availability-message");
        try {
          await controller.updateShopAvailability(target.dataset.id, target);
          await model.loadOwnerShops();
          const currentMessage = document.querySelector(`#availability-message-${target.dataset.id}`);
          if (currentMessage) { currentMessage.textContent = "Saved"; currentMessage.classList.add("is-success"); }
        } catch (error) {
          message.textContent = error.message;
          message.classList.add("is-error");
        }
      });
      view.addHandler("click", ".request-action", async (event, target) => {
        const form = target.closest(".request-response-form");
        const feedback = form.querySelector(".request-feedback");
        const buttons = form.querySelectorAll(".request-action");
        buttons.forEach((button) => { button.disabled = true; });
        try {
          await controller.updateHomeServiceRequest(form.dataset.id, target.dataset.status, form);
          await model.loadOwnerRequests();
        } catch (error) {
          feedback.textContent = error.message;
          feedback.classList.add("is-error");
          buttons.forEach((button) => { button.disabled = false; });
        }
      });
    }
    if (page === "customer") {
      view.addHandler("click", ".cancel-request", async (event, target) => {
        const card = target.closest(".appointment-card");
        const feedback = card.querySelector(".request-feedback");
        target.disabled = true;
        try {
          await controller.cancelHomeServiceRequest(target.dataset.id);
          await model.loadCustomerRequests();
        } catch (error) {
          feedback.textContent = error.message;
          feedback.classList.add("is-error");
          target.disabled = false;
        }
      });
    }
  } else if (page === "admin") {
    if (!model.state.user || model.state.user.role !== "admin") { location.href = "login.html"; return; }
    await model.loadAdmin();
    const view = new AdminView(app);
    model.subscribe((state) => view.render(state));
    view.render(model.state);
    view.addHandler("click", ".approve-shop", async (event, target) => {
      try { await controller.approveShop(target.dataset.id); } catch (error) { alert(error.message); }
    });
    view.addHandler("click", ".reject-shop", async (event, target) => {
      try { await controller.rejectShop(target.dataset.id); } catch (error) { alert(error.message); }
    });
  } else if (page === "profile") {
    if (!model.state.user) { location.href = "login.html"; return; }
    const view = new ProfileView(app);
    view.render(model.state.user);
    view.addHandler("submit", "#profile-form", async (event) => {
      event.preventDefault();
      const button = event.target.querySelector('button[type="submit"]');
      button.disabled = true;
      try {
        await controller.updateProfile(event.target);
        view.render(model.state.user);
        showFeedback(document.querySelector("#profile-message"), "Your profile has been updated.", "success");
      } catch (error) {
        showFeedback(document.querySelector("#profile-message"), error.message, "error");
      } finally {
        const currentButton = document.querySelector("#profile-form button[type=\"submit\"]");
        if (currentButton) currentButton.disabled = false;
      }
    });
  }
}

start();
