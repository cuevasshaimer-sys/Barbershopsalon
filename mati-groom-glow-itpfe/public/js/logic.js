export const validateEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value).trim());

export function validatePassword(password) {
  if (typeof password !== "string" || password.length < 8) throw new Error("Password must be at least 8 characters.");
  return true;
}

export function validateShopName(name) {
  if (typeof name !== "string" || name.trim().length < 3) throw new Error("Shop name must be at least 3 characters.");
  return true;
}

export function validateRequiredShopFields(data) {
  if (!data.name?.trim() || !data.description?.trim() || !data.address?.trim() || !data.categoryId) {
    throw new Error("Name, description, address, and category are required.");
  }
  validateShopName(data.name);
  return true;
}

export function validateServicePrice(price) {
  if (!Number.isFinite(Number(price)) || Number(price) < 0) throw new Error("Service price must be zero or greater.");
  return true;
}

export function validateRating(rating) {
  const value = Number(rating);
  if (!Number.isInteger(value) || value < 1 || value > 5) throw new Error("Rating must be from 1 to 5.");
  return true;
}

export function validateReviewComment(comment = "") {
  if (String(comment).length > 1000) throw new Error("Review comments must be 1000 characters or fewer.");
  return true;
}

export function formatPeso(value) {
  return new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP" }).format(Number(value) || 0);
}

export function formatPrice(value) {
  const amount = Number(value);
  return `₱${new Intl.NumberFormat("en-PH", { maximumFractionDigits: 2 }).format(Number.isFinite(amount) ? amount : 0)}`;
}

export function priceRange(shop) {
  const low = shop.lowest_price;
  const high = shop.highest_price;
  if (low === null || low === undefined) return "Price not listed";
  const lowText = formatPrice(low);
  if (high === null || high === undefined || Number(high) === Number(low)) return lowText;
  return `${lowText} - ${formatPrice(high)}`;
}

export function formatHours(hours) {
  const match = String(hours || "").match(/^(\d{2}):(\d{2})-(\d{2}):(\d{2})$/);
  if (!match) return hours || "Hours not listed";
  const to12 = (hour, minute) => {
    const value = Number(hour);
    const suffix = value >= 12 ? "PM" : "AM";
    const display = value % 12 || 12;
    return `${display}:${minute} ${suffix}`;
  };
  return `${to12(match[1], match[2])} – ${to12(match[3], match[4])}`;
}

export function formatDate(value) {
  return new Intl.DateTimeFormat("en-PH", { dateStyle: "medium" }).format(new Date(value));
}

export function timeAgo(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const seconds = Math.max(1, Math.floor((Date.now() - date.getTime()) / 1000));
  if (seconds < 60) return `${seconds} sec${seconds === 1 ? "" : "s"} ago`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} min${minutes === 1 ? "" : "s"} ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days} day${days === 1 ? "" : "s"} ago`;
  return formatDate(value);
}

export function initials(name, fallback = "MG") {
  const letters = String(name || "")
    .trim()
    .replace(/^(TEST|DEMO)\s+/i, "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
    .toUpperCase();
  return letters || fallback;
}

const HTML_ENTITIES = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;"
};

export const escapeHtml = (value = "") =>
  String(value).replace(/[&<>"']/g, (character) => HTML_ENTITIES[character]);
