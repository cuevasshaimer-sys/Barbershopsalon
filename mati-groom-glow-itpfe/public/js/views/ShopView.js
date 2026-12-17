import { View } from "./View.js";
import { escapeHtml, formatPeso } from "../logic.js";
import { renderShopMap } from "../map.js";

export class ShopView extends View {
  render(state) {
    const filters = state.shopFilters || {};
    const shops = state.shops || [];
    super.render(`<main class="section shops-page"><div class="container">
      <div class="shops-heading"><div><span class="eyebrow">Mati City directory</span><h1>Find your next favorite shop</h1><p class="muted">Search approved barbershops and salons, check live chair availability, and explore on the map.</p></div><div class="result-count">${shops.length} ${shops.length === 1 ? "shop" : "shops"} found</div></div>
      <form class="filter-bar locator-filters" id="shop-search-form"><label class="sr-only" for="shop-search">Search shops</label><input id="shop-search" name="search" value="${escapeHtml(filters.search || "")}" placeholder="Search shops, services, or places" type="search">
        <label class="sr-only" for="category-filter">Business type</label><select id="category-filter" name="category"><option value="">All business types</option><option value="Barbershop" ${filters.category === "Barbershop" ? "selected" : ""}>Barbershop</option><option value="Salon" ${filters.category === "Salon" ? "selected" : ""}>Salon</option></select>
        <label class="sr-only" for="shop-sort">Sort shops</label><select id="shop-sort" name="sort"><option value="newest" ${!filters.sort || filters.sort === "newest" ? "selected" : ""}>Recently added</option><option value="name" ${filters.sort === "name" ? "selected" : ""}>Name A-Z</option></select>
        <label class="availability-filter"><input id="available-only" name="availableOnly" type="checkbox" value="1" ${filters.availableOnly === "1" ? "checked" : ""}> Chairs available</label><button class="btn btn-primary" type="submit">Search</button>
      </form>
      <div class="directory-layout"><section id="shop-results" class="directory-list" aria-label="Shop search results">
        ${shops.length ? shops.map((shop) => {
          const availabilityKnown = shop.available_chairs !== null && shop.available_chairs !== undefined;
          const chairs = Number(shop.available_chairs) || 0;
          const lowestPrice = Number.isFinite(Number(shop.lowest_price)) ? formatPeso(shop.lowest_price) : null;
          const availabilityText = !availabilityKnown ? "Availability not reported" : chairs ? `${chairs} of ${Number(shop.total_chairs) || chairs} chairs free` : "No chairs available right now";
          return `<article class="card directory-card"><div class="directory-card-body"><div class="shop-meta"><span class="badge">${escapeHtml(shop.category)}</span><strong class="shop-rating">★ ${Number(shop.average_rating || 0).toFixed(1)} <small>(${Number(shop.review_count || 0)})</small></strong></div><h2><a href="shop-details.html?id=${encodeURIComponent(shop.id)}">${escapeHtml(shop.name)}</a></h2><p class="directory-address">${escapeHtml(shop.address || shop.barangay || "Mati City")}</p>${Number(shop.home_service_available) === 1 ? '<span class="home-service-tag">Home service available</span>' : ""}<div class="directory-meta"><span class="${!availabilityKnown ? "availability-unknown" : chairs ? "availability-open" : "availability-full"}">${availabilityText}</span><span>${escapeHtml(shop.opening_hours || "Hours not listed")}</span></div>${lowestPrice ? `<p class="starting-price">Services from <strong>${lowestPrice}</strong></p>` : ""}<a class="directory-link" href="shop-details.html?id=${encodeURIComponent(shop.id)}">Shop details <span aria-hidden="true">→</span></a></div></article>`;
        }).join("") : state.shopsLoaded ? '<div class="empty">No approved shops match these filters. Try another search or clear the availability filter.</div>' : '<div class="empty">Loading approved shops...</div>'}
      </section><aside class="map-panel directory-map-panel"><div class="map-panel-header"><span><span class="map-live-dot"></span> SHOP LOCATIONS</span><small>Mati City</small></div><div id="shops-map" class="locator-map directory-map" role="application" aria-label="Map of shops matching your search"></div><div class="map-attribution-note">Free OpenStreetMap tiles. Select a pin for shop details and Google Maps directions. Only listings with map coordinates appear.</div></aside></div>
    </div></main>`);
    renderShopMap(this.root.querySelector("#shops-map"), shops);
  }
}
