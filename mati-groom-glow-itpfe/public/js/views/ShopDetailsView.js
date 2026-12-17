import { View } from "./View.js";
import { escapeHtml, formatPeso, formatDate } from "../logic.js";

function localDateValue() {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function homeServiceSection(shop, user) {
  if (Number(shop.home_service_available) !== 1) return "";
  const fee = Number(shop.home_service_fee) || 0;
  const availability = fee ? formatPeso(fee) : "No additional travel fee";

  if (user?.role !== "customer") {
    const accountMessage = user
      ? "Home-service requests are available to customer accounts."
      : "Sign in with a customer account to request a visit.";
    return `<section class="card detail-section home-service-card"><span class="eyebrow">At-home appointments</span><h2>Home service available</h2><p>Coverage: ${escapeHtml(shop.home_service_area || "Contact the shop to confirm coverage.")}</p><p><strong>Travel fee:</strong> ${availability}</p><p class="muted">${accountMessage}</p>${user ? "" : '<a class="btn btn-primary" href="login.html">Sign in to request</a>'}</section>`;
  }

  const services = shop.services || [];
  return `<section class="card detail-section home-service-card" id="home-service">
    <span class="eyebrow">At-home appointments</span><h2>Request a home visit</h2>
    <p>Send your preferred time and address. The shop will confirm before the appointment is booked.</p>
    <div class="home-service-summary"><span><strong>Coverage</strong>${escapeHtml(shop.home_service_area || "Confirm with the shop")}</span><span><strong>Travel fee</strong>${availability}</span></div>
    ${services.length ? `<form id="home-service-form" class="home-service-form">
      <div class="field"><label for="request-service">Service</label><select id="request-service" name="serviceId" required><option value="">Choose a service</option>${services.map((service) => `<option value="${encodeURIComponent(service.id)}">${escapeHtml(service.name)} · ${formatPeso(service.price)}</option>`).join("")}</select></div>
      <div class="form-grid"><div class="field"><label for="requested-date">Preferred date</label><input id="requested-date" name="requestedDate" type="date" min="${localDateValue()}" required></div><div class="field"><label for="requested-time">Preferred time</label><input id="requested-time" name="requestedTime" type="time" required></div></div>
      <div class="field"><label for="home-address">Home address</label><input id="home-address" name="homeAddress" maxlength="255" autocomplete="street-address" placeholder="House number, street, and landmark" required></div>
      <div class="form-grid"><div class="field"><label for="home-barangay">Barangay</label><input id="home-barangay" name="barangay" maxlength="120" autocomplete="address-level3" required></div><div class="field"><label for="customer-phone">Contact number</label><input id="customer-phone" name="customerPhone" type="tel" value="${escapeHtml(user.phone || "")}" maxlength="30" autocomplete="tel" required></div></div>
      <div class="field"><label for="customer-note">Notes for the shop <span class="field-optional">(optional)</span></label><textarea id="customer-note" name="customerNote" rows="3" maxlength="1000" placeholder="Gate instructions or other details"></textarea></div>
      <div id="home-service-message" aria-live="polite"></div><button class="btn btn-primary" type="submit">Send request</button>
    </form>` : '<div class="empty">This shop has not added any bookable services yet.</div>'}
  </section>`;
}

export class ShopDetailsView extends View {
  render(state) {
    const shop = state.shop;
    if (!shop) return this.renderSpinner();
    const availabilityKnown = shop.available_chairs !== null && shop.available_chairs !== undefined;
    const availableChairs = Number(shop.available_chairs) || 0;
    const hasLocation = shop.latitude !== null && shop.latitude !== undefined &&
      shop.longitude !== null && shop.longitude !== undefined;
    const mapLink = hasLocation
      ? `<a class="btn btn-outline" href="https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${shop.latitude},${shop.longitude}`)}" target="_blank" rel="noopener noreferrer">Open directions in Google Maps</a>`
      : "";

    super.render(`<header class="detail-hero"><div class="container"><a class="detail-back" href="shops.html">← Back to shops</a><span class="eyebrow" style="color:var(--gold)">${escapeHtml(shop.category)}</span><h1>${escapeHtml(shop.name)}</h1><p>${escapeHtml(shop.address)}</p></div></header>
      <main class="section"><div class="container detail-grid"><div><section class="card detail-section"><div class="detail-shop-heading"><div><span class="eyebrow">About this business</span><h2>${escapeHtml(shop.name)}</h2></div><span class="availability-pill ${!availabilityKnown ? "is-unknown" : availableChairs ? "is-open" : "is-full"}">${!availabilityKnown ? "Availability not reported" : availableChairs ? `${availableChairs} chairs available` : "No chairs available"}</span></div><p>${escapeHtml(shop.description)}</p></section>
      <section class="card detail-section" style="margin-top:24px"><h2>Services & pricing</h2>${shop.services.length ? shop.services.map((service) => `<div class="service-row"><div><strong>${escapeHtml(service.name)}</strong><div class="muted">${escapeHtml(service.description || "")}${service.duration_minutes ? ` · ${Number(service.duration_minutes)} min` : ""}</div></div><strong>${formatPeso(service.price)}</strong></div>`).join("") : '<div class="empty">No services listed yet.</div>'}</section>
      ${homeServiceSection(shop, state.user)}
      <section class="card detail-section" style="margin-top:24px"><h2>Customer reviews</h2>${shop.reviews.length ? shop.reviews.map((review) => `<article class="review"><strong>${escapeHtml(review.reviewer_name)}</strong> · ★ ${Number(review.rating)}<p>${escapeHtml(review.comment || "No comment.")}</p><small class="muted">${formatDate(review.created_at)}</small></article>`).join("") : '<div class="empty">No reviews yet.</div>'}<form id="review-form" class="field"><label for="review-rating">Your rating</label><select id="review-rating" name="rating"><option value="5">5 - Excellent</option><option value="4">4 - Good</option><option value="3">3 - Average</option><option value="2">2 - Fair</option><option value="1">1 - Poor</option></select><label for="review-comment">Comment</label><textarea id="review-comment" name="comment" maxlength="1000"></textarea><button class="btn btn-primary" type="submit">Submit review</button></form></section></div>
      <aside><section class="card detail-section detail-info"><span class="eyebrow">Plan your visit</span><h2>Shop information</h2><p><strong>Address</strong><br>${escapeHtml(shop.address)}</p><p><strong>Barangay</strong><br>${escapeHtml(shop.barangay || "Not specified")}</p><p><strong>Phone</strong><br>${escapeHtml(shop.phone || "Not provided")}</p><p><strong>Opening hours</strong><br>${escapeHtml(shop.opening_hours || "Not provided")}</p><p><strong>Walk-in availability</strong><br>${availabilityKnown ? `${availableChairs} of ${Number(shop.total_chairs) || 0} chairs free` : "Not reported by the shop"}</p>${mapLink}</section></aside></div></main>`);
  }
}
