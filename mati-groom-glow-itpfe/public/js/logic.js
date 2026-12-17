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

export function formatDate(value) {
  return new Intl.DateTimeFormat("en-PH", { dateStyle: "medium" }).format(new Date(value));
}

export function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
}
