import { View } from "./View.js";
import { escapeHtml, formatPeso } from "../logic.js";
import { renderShopMap } from "../map.js";

const requestStatus = {
  requested: "Awaiting shop response",
  accepted: "Confirmed",
  declined: "Declined",
  completed: "Completed",
  cancelled: "Cancelled"
};

function appointmentDate(value) {
  const date = String(value || "").slice(0, 10);
  const parsed = new Date(`${date}T00:00:00`);
  return Number.isNaN(parsed.getTime())
    ? "Date pending"
    : new Intl.DateTimeFormat("en-PH", { dateStyle: "medium" }).format(parsed);
}

function appointmentTime(value) {
  const time = String(value || "").slice(0, 5);
  const parsed = new Date(`2000-01-01T${time}:00`);
  return Number.isNaN(parsed.getTime())
    ? "Time pending"
    : new Intl.DateTimeFormat("en-PH", { hour: "numeric", minute: "2-digit" }).format(parsed);
}

function customerRequestCard(request) {
  const cancellable = ["requested", "accepted"].includes(request.status);
  const total = Number(request.service_price) + Number(request.travel_fee);
  const directions = request.latitude !== null && request.longitude !== null
    ? `<a class="dashboard-action" href="https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${request.latitude},${request.longitude}`)}" target="_blank" rel="noopener noreferrer">Directions to shop</a>`
    : "";
  return `<article class="card appointment-card">
    <div class="appointment-card-heading"><div><span class="eyebrow">${escapeHtml(request.shop_name)}</span><h3>${escapeHtml(request.service_name)}</h3></div><span class="request-status status-${escapeHtml(request.status)}">${escapeHtml(requestStatus[request.status] || request.status)}</span></div>
    <div class="appointment-facts"><span><strong>Preferred visit</strong>${appointmentDate(request.requested_date)} · ${appointmentTime(request.requested_time)}</span><span><strong>Home-service address</strong>${escapeHtml(request.home_address)}, ${escapeHtml(request.barangay)}</span><span><strong>Estimated total</strong>${formatPeso(total)} <small>(${formatPeso(request.service_price)} service + ${formatPeso(request.travel_fee)} travel)</small></span></div>
    ${request.response_note ? `<p class="appointment-note"><strong>Shop update:</strong> ${escapeHtml(request.response_note)}</p>` : ""}
    <div class="appointment-actions">${directions}${cancellable ? `<button class="btn btn-outline cancel-request" data-id="${encodeURIComponent(request.id)}" type="button">Cancel request</button>` : ""}<small class="request-feedback" aria-live="polite"></small></div>
  </article>`;
}

function ownerRequestCard(request) {
  const canRespond = request.status === "requested";
  const canComplete = request.status === "accepted";
  const controls = canRespond || canComplete
    ? `<form class="request-response-form" data-id="${encodeURIComponent(request.id)}">
        <label class="sr-only" for="response-note-${encodeURIComponent(request.id)}">Optional message to ${escapeHtml(request.customer_name)}</label>
        <textarea id="response-note-${encodeURIComponent(request.id)}" name="responseNote" rows="2" maxlength="500" placeholder="Optional message for the customer"></textarea>
        <div class="request-response-actions">
          ${canRespond ? `<button class="btn btn-primary request-action" data-status="accepted" type="button">Accept request</button><button class="btn btn-outline request-action" data-status="declined" type="button">Decline</button>` : ""}
          ${canComplete ? '<button class="btn btn-primary request-action" data-status="completed" type="button">Mark completed</button>' : ""}
        </div><small class="request-feedback" aria-live="polite"></small>
      </form>`
    : "";
  return `<article class="card owner-request-card">
    <div class="appointment-card-heading"><div><span class="eyebrow">${escapeHtml(request.shop_name)}</span><h3>${escapeHtml(request.service_name)}</h3></div><span class="request-status status-${escapeHtml(request.status)}">${escapeHtml(requestStatus[request.status] || request.status)}</span></div>
    <div class="appointment-facts"><span><strong>Customer</strong>${escapeHtml(request.customer_name)} · <a href="tel:${encodeURIComponent(request.customer_phone)}">${escapeHtml(request.customer_phone)}</a></span><span><strong>Requested visit</strong>${appointmentDate(request.requested_date)} · ${appointmentTime(request.requested_time)}</span><span><strong>Home address</strong>${escapeHtml(request.home_address)}, ${escapeHtml(request.barangay)}</span><span><strong>Service + travel</strong>${formatPeso(request.service_price)} + ${formatPeso(request.travel_fee)}</span></div>
    ${request.customer_note ? `<p class="appointment-note"><strong>Customer notes:</strong> ${escapeHtml(request.customer_note)}</p>` : ""}
    ${request.response_note ? `<p class="appointment-note"><strong>Your response:</strong> ${escapeHtml(request.response_note)}</p>` : ""}
    ${controls}
  </article>`;
}

export class DashboardView extends View {
  render(state) {
    const role = state.user?.role;
    const shops = state.ownerShops || [];
    const ownerRequests = state.ownerRequests || [];
    const customerRequests = state.customerRequests || [];
    const availableShops = state.shops || [];
    const currentlyAvailable = availableShops.filter((shop) => Number(shop.available_chairs) > 0);

    super.render(`<main class="dashboard"><aside class="sidebar"><strong>Mati Groom & Glow</strong><a href="shops.html">Find shops</a>${role === "owner" ? '<a href="owner-dashboard.html">My workspace</a><a href="add-shop.html">Add a shop</a>' : ""}<a href="profile.html">My profile</a></aside><section class="dashboard-main">
      <div class="dashboard-heading"><div><span class="eyebrow">${role === "owner" ? "Business workspace" : "Your account"}</span><h1>${role === "owner" ? "Owner dashboard" : "Customer dashboard"}</h1><p class="muted">${role === "owner" ? "Manage your listings, home-service requests, and walk-in availability." : "Discover approved Mati shops and keep track of your home-service requests."}</p></div>${role === "owner" ? '<a class="btn btn-primary" href="add-shop.html">+ Add a shop</a>' : '<a class="btn btn-primary" href="shops.html">Explore shops</a>'}</div>
      ${role === "owner" ? `<div class="stat-grid dashboard-stat-grid">
        <article class="card stat"><span>My listings</span><strong>${shops.length}</strong><small>${shops.filter((shop) => shop.status === "approved").length} visible in directory</small></article>
        <article class="card stat"><span>Pending review</span><strong>${shops.filter((shop) => shop.status === "pending").length}</strong><small>Waiting for admin approval</small></article>
        <article class="card stat"><span>New requests</span><strong>${ownerRequests.filter((request) => request.status === "requested").length}</strong><small>Home-service requests to respond to</small></article>
        <article class="card stat"><span>Confirmed visits</span><strong>${ownerRequests.filter((request) => request.status === "accepted").length}</strong><small>Accepted appointments</small></article>
      </div>
      <section class="dashboard-section"><div class="section-heading-row"><div><span class="eyebrow">Customer activity</span><h2>Home-service requests</h2><p class="muted">Review the preferred time, service, and customer location. A request is not confirmed until you accept it.</p></div><span class="badge">${ownerRequests.length} total</span></div>
        <div class="request-list">${ownerRequests.length ? ownerRequests.map(ownerRequestCard).join("") : '<div class="empty card">No home-service requests yet. Enable at-home appointments on an approved listing to receive requests.</div>'}</div>
      </section>
      <section class="dashboard-section"><div class="section-heading-row"><div><span class="eyebrow">Your locations</span><h2>Shop map</h2><p class="muted">Pins show the map locations set on your listings.</p></div></div><div class="map-panel"><div id="owner-map" class="locator-map dashboard-map" role="application" aria-label="Map of your shop locations"></div><div class="map-attribution-note">Shop pins use free OpenStreetMap tiles.</div></div></section>
      <section class="dashboard-section"><div class="section-heading-row"><div><span class="eyebrow">Manage your business</span><h2>Your listings</h2></div></div><div class="table-wrap"><table><thead><tr><th>Shop</th><th>Type</th><th>Status</th><th>Chairs available</th><th>Home service</th><th>Actions</th></tr></thead><tbody>${shops.length ? shops.map((shop) => `<tr><td><strong>${escapeHtml(shop.name)}</strong>${shop.rejection_reason ? `<small class="rejection-note">Review note: ${escapeHtml(shop.rejection_reason)}</small>` : ""}</td><td>${escapeHtml(shop.category)}</td><td class="status-${escapeHtml(shop.status)}">${escapeHtml(shop.status[0].toUpperCase() + shop.status.slice(1))}</td><td><form class="availability-form" data-id="${encodeURIComponent(shop.id)}"><label class="sr-only" for="chairs-${encodeURIComponent(shop.id)}">Available chairs at ${escapeHtml(shop.name)}</label><input id="chairs-${encodeURIComponent(shop.id)}" name="availableChairs" type="number" min="0" max="${Number(shop.total_chairs) || 1}" value="${Number(shop.available_chairs) || 0}" required><button class="btn btn-outline" type="submit">Save</button><small id="availability-message-${encodeURIComponent(shop.id)}" class="availability-message" aria-live="polite"></small></form></td><td>${Number(shop.home_service_available) === 1 ? `<span class="availability-open">On</span><small class="listing-subdetail">${escapeHtml(shop.home_service_area || "")}</small>` : '<span class="muted">Off</span>'}</td><td><a class="dashboard-action" href="edit-shop.html?id=${encodeURIComponent(shop.id)}">Edit</a></td></tr>`).join("") : '<tr><td colspan="6" class="muted">No listings yet. Add a shop to get started.</td></tr>'}</tbody></table></div><p class="field-hint">Chair availability saves immediately and does not require another listing review.</p></section>` : `<section class="customer-welcome card"><span class="eyebrow">Explore local</span><h2>Find a shop that fits your day.</h2><p>Browse registered, approved shops on the map. Check chair availability and request a home visit from shops that offer it.</p><a class="btn btn-outline" href="shops.html">Open the shop locator →</a></section>
      <section class="dashboard-section"><div class="section-heading-row"><div><span class="eyebrow">Approved local businesses</span><h2>Shop locations</h2><p class="muted">Browse registered shops on the map, then open a listing to see services and request a home visit.</p></div><a class="dashboard-action" href="shops.html">View all shops →</a></div>
        <div class="directory-layout customer-map-layout"><div class="map-panel"><div class="map-panel-header"><span><span class="map-live-dot"></span> MATI CITY DIRECTORY</span><small>${availableShops.length} approved</small></div><div id="customer-map" class="locator-map dashboard-map" role="application" aria-label="Map of approved local shops"></div><div class="map-attribution-note">Select a pin to view the shop and get directions. Only listings with coordinates appear.</div></div>
        <div class="dashboard-shop-list">${currentlyAvailable.length ? currentlyAvailable.slice(0, 4).map((shop) => `<article class="card customer-shop-card"><div class="shop-meta"><span class="badge">${escapeHtml(shop.category)}</span><span class="availability-open">${Number(shop.available_chairs) || 0} chairs free</span></div><h3>${escapeHtml(shop.name)}</h3><p>${escapeHtml(shop.barangay || shop.address || "Mati City")}</p>${Number(shop.home_service_available) === 1 ? '<span class="home-service-tag">Home service available</span>' : ""}<a class="directory-link" href="shop-details.html?id=${encodeURIComponent(shop.id)}">View services & details →</a></article>`).join("") : '<div class="empty card">No approved shops are reporting free chairs right now. Browse all listings to see their services and hours.</div>'}</div></div>
      </section>
      <section class="dashboard-section"><div class="section-heading-row"><div><span class="eyebrow">Your appointments</span><h2>Home-service requests</h2><p class="muted">The shop must accept a request before the visit is confirmed.</p></div><a class="dashboard-action" href="shops.html">Request a home visit →</a></div>
        <div class="request-list">${customerRequests.length ? customerRequests.map(customerRequestCard).join("") : '<div class="empty card">No home-service requests yet. Choose an approved shop that offers at-home appointments to get started.</div>'}</div>
      </section>`}
    </section></main>`);

    if (role === "owner") renderShopMap(this.root.querySelector("#owner-map"), shops);
    if (role === "customer") renderShopMap(this.root.querySelector("#customer-map"), availableShops);
  }
}
