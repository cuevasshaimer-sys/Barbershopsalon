import { api } from "./api.js";

export class Model {
  constructor() {
    this.state = {
      user: null, shops: [], shopsLoaded: false, shop: null, shopFilters: {},
      stats: null, pendingShops: [], ownerShops: [], customerRequests: [], ownerRequests: []
    };
    this.subscribers = [];
  }
  subscribe(callback) { this.subscribers.push(callback); }
  notify() { this.subscribers.forEach((callback) => callback(this.state)); }
  async loadMe() { const data = await api("/auth/me"); this.state.user = data.user; this.notify(); }
  async loadShops(filters = {}) {
    const params = new URLSearchParams(filters);
    const data = await api(`/shops?${params}`);
    this.state.shops = data.shops;
    this.state.shopsLoaded = true;
    this.state.shopFilters = { ...filters };
    this.notify();
  }
  async loadShop(id) { const data = await api(`/shops/${id}`); this.state.shop = data.shop; this.notify(); }
  async register(payload) { return api("/auth/register", { method: "POST", body: JSON.stringify(payload) }); }
  async login(payload) { const data = await api("/auth/login", { method: "POST", body: JSON.stringify(payload) }); this.state.user = data.user; this.notify(); return data; }
  async logout() { await api("/auth/logout", { method: "POST", body: "{}" }); this.state.user = null; this.notify(); }
  async saveShop(payload, id = null) {
    return api(id ? `/shops/${id}` : "/shops", { method: id ? "PUT" : "POST", body: JSON.stringify(payload) });
  }
  async updateShopAvailability(id, availableChairs) {
    return api(`/shops/${id}/availability`, { method: "PATCH", body: JSON.stringify({ availableChairs }) });
  }
  async loadOwnerShops() { const data = await api("/owner/shops"); this.state.ownerShops = data.shops; this.notify(); }
  async loadCustomerRequests() {
    const data = await api("/customer/home-service-requests");
    this.state.customerRequests = data.requests;
    this.notify();
  }
  async loadOwnerRequests() {
    const data = await api("/owner/home-service-requests");
    this.state.ownerRequests = data.requests;
    this.notify();
  }
  async createHomeServiceRequest(payload) {
    return api("/home-service-requests", { method: "POST", body: JSON.stringify(payload) });
  }
  async updateOwnerRequest(id, payload) {
    return api(`/owner/home-service-requests/${encodeURIComponent(id)}/status`, { method: "PATCH", body: JSON.stringify(payload) });
  }
  async cancelCustomerRequest(id) {
    return api(`/customer/home-service-requests/${encodeURIComponent(id)}/cancel`, { method: "PATCH", body: "{}" });
  }
  async loadAdmin() {
    const [stats, pending] = await Promise.all([api("/admin/stats"), api("/admin/shops/pending")]);
    this.state.stats = stats.stats;
    this.state.pendingShops = pending.shops;
    this.notify();
  }
  async approveShop(id) { return api(`/admin/shops/${id}/approve`, { method: "PATCH", body: "{}" }); }
  async rejectShop(id, reason) { return api(`/admin/shops/${id}/reject`, { method: "PATCH", body: JSON.stringify({ reason }) }); }
  async createReview(payload) { return api("/reviews", { method: "POST", body: JSON.stringify(payload) }); }
  async updateProfile(payload) {
    const data = await api("/users/me", { method: "PUT", body: JSON.stringify(payload) });
    this.state.user = data.user;
    this.notify();
  }
}
