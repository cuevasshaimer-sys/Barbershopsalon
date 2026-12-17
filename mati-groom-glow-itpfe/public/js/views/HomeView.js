import { View } from "./View.js";
import { escapeHtml } from "../logic.js";
import { renderShopMap } from "../map.js";

function locatorResult(shop) {
  const availabilityKnown = shop.available_chairs !== null && shop.available_chairs !== undefined;
  const chairs = Number(shop.available_chairs) || 0;
  const availabilityText = !availabilityKnown ? "Availability not reported" : chairs ? `${chairs} chairs free` : "Currently full";
  return `<article class="locator-result">
    <div class="locator-result-top"><span class="badge">${escapeHtml(shop.category)}</span><span class="${!availabilityKnown ? "availability-unknown" : chairs ? "availability-open" : "availability-full"}">${availabilityText}</span></div>
    <h3><a href="shop-details.html?id=${encodeURIComponent(shop.id)}">${escapeHtml(shop.name)}</a></h3>
    <p class="muted">${escapeHtml(shop.barangay || shop.address || "Mati City")}</p>
    ${Number(shop.home_service_available) === 1 ? '<span class="home-service-tag">Home service available</span>' : ""}
    <div class="locator-result-foot"><span>${escapeHtml(shop.opening_hours || "Hours not listed")}</span><span>★ ${Number(shop.average_rating || 0).toFixed(1)}</span></div>
  </article>`;
}

export class HomeView extends View {
  render(state) {
    const shops = state.shops || [];
    const preview = shops.slice(0, 4);
    const listingContent = preview.length
      ? preview.map(locatorResult).join("")
      : state.shopsLoaded
        ? '<div class="empty locator-empty">No approved shops yet. Check back soon or invite your local shop to join.</div>'
        : '<div class="empty locator-empty">Loading approved shops...</div>';
    const listingFooter = preview.length
      ? '<a class="locator-all-link" href="shops.html">See all shops in Mati <span aria-hidden="true">→</span></a>'
      : state.shopsLoaded
        ? '<a class="btn btn-outline" href="register.html">Create an account</a>'
        : "";
    super.render(`
      <section class="hero"><div class="container hero-layout">
        <div class="hero-copy"><span class="eyebrow">Mati City · Davao Oriental</span>
          <h1>Your next great cut is <em>closer than you think.</em></h1>
          <p>Find trusted barbershops and salons around Mati. Compare services, check chair availability, and get directions in one place.</p>
          <form class="search-shell" id="home-search"><label class="sr-only" for="home-search-input">Search barbershops or salons</label><input id="home-search-input" name="search" aria-label="Search shops" placeholder="Try a haircut, salon, or neighborhood"><button class="btn btn-primary" type="submit">Find a shop <span aria-hidden="true">→</span></button></form>
          <div class="hero-note"><span class="hero-note-dot"></span> Locally listed businesses · Admin reviewed</div>
        </div>
        <div class="hero-map-panel"><div class="map-panel"><div class="map-panel-header"><span><span class="map-live-dot"></span> MATI CITY DIRECTORY</span><small>${shops.length} ${shops.length === 1 ? "approved shop" : "approved shops"}</small></div><div id="home-map" class="locator-map" role="application" aria-label="Map of approved barbershops and salons in Mati City"></div><div class="map-attribution-note">Free OpenStreetMap tiles. Select a pin for shop details and directions. The map stays centered on Mati City when no shops are listed.</div></div></div>
      </div></section>

      <section class="section locator-section" id="nearby"><div class="container">
        <div class="locator-heading"><div><span class="eyebrow">The local guide</span><h2>Find your spot in Mati</h2><p class="muted">Explore approved shops on the map or browse the latest listings.</p></div><a class="btn btn-outline" href="shops.html">Browse all shops <span aria-hidden="true">→</span></a></div>
        <div class="locator-layout locator-layout-home">
          <div class="locator-results" aria-label="Nearby barbershops and salons">${listingContent}${listingFooter}
          </div>
        </div>
      </div></section>

      <section class="section service-intro"><div class="container"><div class="section-title"><span class="eyebrow">A good place for every style</span><h2>What are you looking for?</h2><p class="muted">From the cleanest fade to a fresh new look, find the right local expert.</p></div>
        <div class="grid grid-2"><a class="category-card category-barber" href="shops.html?category=Barbershop"><span class="category-icon" aria-hidden="true">✂</span><span class="eyebrow">Classic & modern grooming</span><h3>Barbershops</h3><p>Discover skilled barbers, fresh cuts, shaves, and grooming services around Mati.</p><span class="category-link">Explore barbershops <span aria-hidden="true">→</span></span></a>
        <a class="category-card category-salon" href="shops.html?category=Salon"><span class="category-icon" aria-hidden="true">✦</span><span class="eyebrow">Beauty, hair & care</span><h3>Salons</h3><p>Explore local hair and beauty professionals for your next style or self-care day.</p><span class="category-link">Explore salons <span aria-hidden="true">→</span></span></a></div>
      </div></section>

      <section class="section owner-callout"><div class="container"><div class="owner-callout-inner"><div><span class="eyebrow">Own a local business?</span><h2>Let Mati find you.</h2><p>List your shop, share your services, and keep your chair availability up to date. Every listing is reviewed before it goes live.</p></div><a class="btn btn-primary" href="register.html?role=owner">Join as a shop owner <span aria-hidden="true">→</span></a></div></div></section>`);

    renderShopMap(this.root.querySelector("#home-map"), shops);
  }
}
