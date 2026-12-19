import { Model } from "./model.js";
import { validateEmail, validatePassword, validateRequiredShopFields, validateServicePrice, validateRating, validateReviewComment } from "./logic.js";
import { validateImageFileClient } from "./imageUtils.js";

export class Controller {
  constructor(model) { this.model = model; }
  async loadMe() { await this.model.loadMe(); }
  async login(form) {
    const data = new FormData(form);
    const email = data.get("email");
    const password = data.get("password");
    const role = data.get("role") || "customer";
    if (!["customer", "owner"].includes(role)) throw new Error("Choose Customer or Shop Owner in Log in as.");
    if (!validateEmail(email)) throw new Error("Enter a valid email address.");
    validatePassword(password);
    return this.model.login({ email, password, role });
  }
  async register(form) {
    const data = new FormData(form);
    const payload = Object.fromEntries(data.entries());
    payload.termsAccepted = data.get("termsAccepted") === "on";
    if (!validateEmail(payload.email)) throw new Error("Enter a valid email address.");
    validatePassword(payload.password);
    if (payload.password !== payload.confirmPassword) throw new Error("Passwords do not match.");
    if (!payload.termsAccepted) throw new Error("You must accept the terms.");
    return this.model.register(payload);
  }
  async saveShop(form, id = null) {
    const data = new FormData(form);
    const payload = {
      name: data.get("name"), description: data.get("description"), categoryId: Number(data.get("categoryId")),
      address: data.get("address"), barangay: data.get("barangay"), phone: data.get("phone"),
      latitude: data.get("latitude") === "" ? null : Number(data.get("latitude")),
      longitude: data.get("longitude") === "" ? null : Number(data.get("longitude")),
      totalChairs: Number(data.get("totalChairs")), availableChairs: Number(data.get("availableChairs")),
      homeServiceAvailable: data.get("homeServiceAvailable") === "on",
      homeServiceArea: data.get("homeServiceArea") || "",
      homeServiceFee: Number(data.get("homeServiceFee") || 0)
    };
    validateRequiredShopFields(payload);
    const openingTime = data.get("openingTime");
    const closingTime = data.get("closingTime");
    if (!openingTime || !closingTime) throw new Error("Opening and closing times are required.");
    payload.openingHours = `${openingTime}-${closingTime}`;
    if (!Number.isInteger(payload.totalChairs) || payload.totalChairs < 1 ||
        !Number.isInteger(payload.availableChairs) || payload.availableChairs < 0 ||
        payload.availableChairs > payload.totalChairs) {
      throw new Error("Available chairs must be between zero and the total number of chairs.");
    }
    const serviceNames = data.getAll("serviceName");
    const servicePrices = data.getAll("servicePrice");
    const serviceDescriptions = data.getAll("serviceDescription");
    const serviceDurations = data.getAll("serviceDuration");
    if (!serviceNames.length) throw new Error("Add at least one service to your listing.");
    payload.services = serviceNames.map((name, index) => {
      const price = servicePrices[index];
      const duration = serviceDurations[index];
      if (!String(name).trim() || price === "") throw new Error("Each service needs a name and a price.");
      validateServicePrice(price);
      if (duration && (!Number.isInteger(Number(duration)) || Number(duration) < 1)) {
        throw new Error("Service duration must be a positive number of minutes.");
      }
      return {
        name: String(name).trim(),
        description: String(serviceDescriptions[index] || "").trim(),
        price: Number(price),
        durationMinutes: duration ? Number(duration) : null
      };
    });
    return this.model.saveShop(payload, id);
  }
  async requestHomeService(shopId, form) {
    const data = new FormData(form);
    return this.model.createHomeServiceRequest({
      shopId,
      serviceId: Number(data.get("serviceId")),
      requestedDate: data.get("requestedDate"),
      requestedTime: data.get("requestedTime"),
      homeAddress: data.get("homeAddress"),
      barangay: data.get("barangay"),
      customerPhone: data.get("customerPhone"),
      customerNote: data.get("customerNote")
    });
  }
  async updateHomeServiceRequest(id, status, form) {
    const data = new FormData(form);
    return this.model.updateOwnerRequest(id, { status, responseNote: data.get("responseNote") || "" });
  }
  async cancelHomeServiceRequest(id) {
    return this.model.cancelCustomerRequest(id);
  }
  async updateShopAvailability(id, form) {
    const data = new FormData(form);
    const availableChairs = Number(data.get("availableChairs"));
    const totalChairs = Number(form.querySelector('[name="availableChairs"]').max);
    if (!Number.isInteger(availableChairs) || availableChairs < 0 || availableChairs > totalChairs) {
      throw new Error("Available chairs must be between zero and the total number of chairs.");
    }
    return this.model.updateShopAvailability(id, availableChairs);
  }
  async submitReview(shopId, form) {
    const data = new FormData(form);
    const rating = Number(data.get("rating"));
    validateRating(rating);
    const comment = String(data.get("comment") || "");
    validateReviewComment(comment);
    return this.model.createReview({ shopId, rating, comment });
  }
  async deleteShop(id) {
    await this.model.deleteShop(id);
    await Promise.allSettled([
      this.model.loadOwnerShops(),
      this.model.loadOwnerReviews(),
      this.model.loadOwnerRequests()
    ]);
  }
  async toggleBookmark(id, shouldSave) {
    await this.model.setBookmark(id, shouldSave);
    await this.model.loadShop(id);
  }
  async removeBookmark(id) {
    await this.model.removeBookmark(id);
  }
  async approveShop(id) { await this.model.approveShop(id); await this.model.loadAdmin(); }
  async rejectShop(id) {
    const reason = window.prompt("Reason for rejection:");
    if (!reason?.trim()) throw new Error("A rejection reason is required.");
    await this.model.rejectShop(id, reason);
    await this.model.loadAdmin();
  }
  async approveOwner(id) { await this.model.approveOwner(id); await this.model.loadAdmin(); }
  async rejectOwner(id) { await this.model.rejectOwner(id); await this.model.loadAdmin(); }
  async updateProfile(form) {
    const data = new FormData(form);
    const name = data.get("name")?.trim();
    if (!name) throw new Error("Name is required.");
    await this.model.updateProfile({ name, phone: data.get("phone") });
  }
  async uploadShopImages(shopId, files) {
    if (!files?.length) throw new Error("Choose at least one image to upload.");
    const error = files.map(validateImageFileClient).find(Boolean);
    if (error) throw new Error(error);
    return this.model.uploadShopImages(shopId, files);
  }
  async replaceShopImage(shopId, imageId, file) {
    const error = validateImageFileClient(file);
    if (error) throw new Error(error);
    return this.model.replaceShopImage(shopId, imageId, file);
  }
  async deleteShopImage(shopId, imageId) {
    return this.model.deleteShopImage(shopId, imageId);
  }
  async uploadProfileImage(file) {
    const error = validateImageFileClient(file);
    if (error) throw new Error(error);
    return this.model.uploadProfileImage(file);
  }
  async deleteProfileImage() {
    return this.model.deleteProfileImage();
  }
}
