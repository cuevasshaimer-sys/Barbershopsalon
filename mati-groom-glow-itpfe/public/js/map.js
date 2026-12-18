import { escapeHtml } from "./logic.js";

const MATI_CENTER = [6.9538, 126.2165];
const LEAFLET_CSS_URL = new URL("../vendor/leaflet/leaflet.css", import.meta.url).href;
const LEAFLET_JS_URL = new URL("../vendor/leaflet/leaflet.js", import.meta.url).href;
const TILE_LAYERS = [
  {
    url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
    options: {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }
  },
  {
    url: "https://{s}.tile.openstreetmap.fr/hot/{z}/{x}/{y}.png",
    options: {
      maxZoom: 19,
      subdomains: "ab",
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors, Humanitarian OpenStreetMap Team'
    }
  }
];
let leafletPromise;
const mapInstances = new WeakMap();
const mapCleanups = new WeakMap();

function loadLeaflet() {
  if (window.L) return Promise.resolve(window.L);
  if (!leafletPromise) {
    leafletPromise = new Promise((resolve, reject) => {
      if (!document.querySelector("link[data-leaflet-css]")) {
        const stylesheet = document.createElement("link");
        stylesheet.rel = "stylesheet";
        stylesheet.href = LEAFLET_CSS_URL;
        stylesheet.dataset.leafletCss = "";
        document.head.append(stylesheet);
      }

      const script = document.createElement("script");
      script.src = LEAFLET_JS_URL;
      script.dataset.leafletJs = "";
      script.onload = () => window.L ? resolve(window.L) : reject(new Error("Map library did not initialize."));
      script.onerror = () => {
        leafletPromise = null;
        script.remove();
        reject(new Error("Map library could not be loaded."));
      };
      document.head.append(script);
    });
  }
  return leafletPromise;
}

function disposeMap(element) {
  const map = mapInstances.get(element);
  if (map) {
    const cleanup = mapCleanups.get(element);
    if (cleanup) cleanup();
    map.remove();
    mapInstances.delete(element);
    mapCleanups.delete(element);
  }
}

export function disposeShopMaps(root) {
  for (const element of root.querySelectorAll(".leaflet-container")) {
    disposeMap(element);
  }
}

export async function renderShopMap(element, shops = [], options = {}) {
  if (!element) return;
  try {
    const L = await loadLeaflet();
    if (!element.isConnected) return;
    disposeMap(element);
    element.innerHTML = "";
    const hasPicker = typeof options.onPick === "function";
    const selectedLatitude = Number(options.latitude);
    const selectedLongitude = Number(options.longitude);
    const hasSelectedLocation = options.latitude !== null && options.latitude !== undefined && options.latitude !== "" &&
      options.longitude !== null && options.longitude !== undefined && options.longitude !== "" &&
      Number.isFinite(selectedLatitude) && Number.isFinite(selectedLongitude);
    const center = hasPicker && hasSelectedLocation
      ? [selectedLatitude, selectedLongitude]
      : MATI_CENTER;
    const map = L.map(element, { scrollWheelZoom: false, zoomAnimation: false, fadeAnimation: false, markerZoomAnimation: false }).setView(center, hasPicker && hasSelectedLocation ? 17 : 14);
    mapInstances.set(element, map);

    let tilesLoaded = 0;
    const addTileLayer = (index) => {
      const config = TILE_LAYERS[index];
      const layer = L.tileLayer(config.url, config.options).addTo(map);
      layer.on("tileload", () => {
        tilesLoaded += 1;
        element.classList.add("map-has-tiles");
      });
      if (index + 1 < TILE_LAYERS.length) {
        let errors = 0;
        layer.on("tileerror", () => {
          errors += 1;
          if (errors >= 3 && tilesLoaded === 0) {
            map.removeLayer(layer);
            addTileLayer(index + 1);
          }
        });
      } else {
        layer.on("tileerror", () => {
          if (tilesLoaded === 0) element.classList.add("map-tiles-unavailable");
        });
      }
      return layer;
    };
    addTileLayer(0);

    const addPin = (latitude, longitude, popup, label) => {
      const icon = L.divIcon({
        className: "shop-map-pin-icon",
        html: `<span class="shop-map-pin"><span>${escapeHtml(label)}</span></span>`,
        iconSize: [38, 46],
        iconAnchor: [19, 43],
        popupAnchor: [0, -40]
      });
      return L.marker([latitude, longitude], { icon, keyboard: true }).bindPopup(popup).addTo(map);
    };

    const pins = [];
    for (const shop of shops) {
      if (shop.latitude === null || shop.latitude === undefined ||
          shop.longitude === null || shop.longitude === undefined) continue;
      const latitude = Number(shop.latitude);
      const longitude = Number(shop.longitude);
      if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) continue;
      const name = escapeHtml(shop.name);
      const address = escapeHtml(shop.address || shop.barangay || "Mati City");
      const availability = shop.available_chairs === null || shop.available_chairs === undefined
        ? "Availability not reported"
        : Number(shop.available_chairs) > 0
          ? `${Number(shop.available_chairs)} chairs available`
          : "No chairs available right now";
      const directions = `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`;
      const popup = `<div class="map-popup-content"><strong>${name}</strong><span>${address}</span><span>${escapeHtml(availability)}</span>${Number(shop.home_service_available) === 1 ? "<span>Home service available</span>" : ""}<div><a href="shop-details.html?id=${encodeURIComponent(shop.id)}">Shop details</a><a href="${directions}" target="_blank" rel="noopener noreferrer">Google Maps directions</a></div></div>`;
      pins.push(addPin(latitude, longitude, popup, pins.length + 1));
    }

    let selectedPin;
    if (hasPicker && hasSelectedLocation) {
      selectedPin = addPin(selectedLatitude, selectedLongitude, "Selected shop location", "P");
    }
    if (hasPicker) {
      map.on("click", (event) => {
        const latitude = event.latlng.lat;
        const longitude = event.latlng.lng;
        if (selectedPin) selectedPin.remove();
        selectedPin = addPin(latitude, longitude, "Selected shop location", "P");
        options.onPick(latitude, longitude);
      });
    } else if (pins.length > 1) {
      map.fitBounds(L.featureGroup(pins).getBounds().pad(0.16));
    } else if (pins.length === 1) {
      map.setView(pins[0].getLatLng(), 15);
    }

    const invalidate = () => {
      if (mapInstances.get(element) !== map) return;
      map.invalidateSize();
    };
    const observer = typeof ResizeObserver === "function" ? new ResizeObserver(invalidate) : null;
    if (observer) observer.observe(element);
    window.addEventListener("resize", invalidate);
    mapCleanups.set(element, () => {
      if (observer) observer.disconnect();
      window.removeEventListener("resize", invalidate);
    });
    window.setTimeout(invalidate, 0);
    window.setTimeout(invalidate, 300);
    window.setTimeout(() => {
      if (tilesLoaded === 0 && mapInstances.get(element) === map) {
        element.classList.add("map-tiles-unavailable");
      }
    }, 6000);
  } catch (error) {
    console.error("Interactive map could not be displayed.", error);
    const shop = shops.find((item) => item.latitude !== null && item.latitude !== undefined &&
      item.longitude !== null && item.longitude !== undefined &&
      Number.isFinite(Number(item.latitude)) && Number.isFinite(Number(item.longitude)));
    const latitude = Number(options.latitude ?? shop?.latitude ?? MATI_CENTER[0]);
    const longitude = Number(options.longitude ?? shop?.longitude ?? MATI_CENTER[1]);
    const fallbackUrl = new URL("https://www.openstreetmap.org/export/embed.html");
    fallbackUrl.searchParams.set("bbox", "126.13,6.90,126.30,7.01");
    fallbackUrl.searchParams.set("layer", "mapnik");
    if (Number.isFinite(latitude) && Number.isFinite(longitude)) {
      fallbackUrl.searchParams.set("marker", `${latitude},${longitude}`);
    }
    element.innerHTML = `<iframe class="map-fallback-frame" title="OpenStreetMap fallback centered on Mati City" src="${escapeHtml(fallbackUrl.toString())}"></iframe><p class="map-fallback-note" role="status">Interactive map unavailable. Showing the OpenStreetMap fallback.</p>`;
  }
}
