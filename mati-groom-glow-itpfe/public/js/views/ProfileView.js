import { View } from "./View.js";
import { escapeHtml, formatDate } from "../logic.js";

const roleLabels = {
  customer: "Customer account",
  owner: "Shop owner account",
  admin: "Administrator account"
};

export class ProfileView extends View {
  render(user) {
    const name = escapeHtml(user.name || "Account holder");
    const email = escapeHtml(user.email || "");
    const phone = escapeHtml(user.phone || "");
    const role = roleLabels[user.role] || "Member account";
    const initials = String(user.name || "MG")
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part.charAt(0))
      .join("")
      .toUpperCase();
    const joinedDate = user.created_at ? formatDate(user.created_at) : "";
    const dashboardByRole = { customer: "customer-dashboard.html", owner: "owner-dashboard.html", admin: "admin-dashboard.html" };
    const dashboardHref = dashboardByRole[user.role] || "index.html";

    super.render(`<main class="section profile-page"><div class="container">
      <header class="profile-heading"><a class="back-link" href="${dashboardHref}">← Back to dashboard</a><div style="margin-top:12px"><span class="eyebrow">Account settings</span><h1>My profile</h1><p class="muted">Review your account information and keep your contact details up to date.</p></div></header>
      <div class="profile-layout">
        <section class="card profile-summary" aria-label="Account overview">
          <div class="profile-avatar" aria-hidden="true">${escapeHtml(initials)}</div>
          <h2>${name}</h2><span class="profile-role">${escapeHtml(role)}</span>
          ${joinedDate ? `<p class="profile-joined">Member since ${escapeHtml(joinedDate)}</p>` : ""}
          <dl class="profile-facts"><div><dt>Email</dt><dd>${email}</dd></div><div><dt>Phone</dt><dd>${phone || "Not added yet"}</dd></div></dl>
        </section>
        <form id="profile-form" class="card profile-form">
          <span class="eyebrow">Personal information</span><h2>Edit contact details</h2><p class="muted">Your email is used to sign in and cannot be changed here.</p>
          <div class="field"><label for="profile-name">Full name</label><input id="profile-name" name="name" value="${name}" maxlength="120" autocomplete="name" required></div>
          <div class="field"><label for="profile-email">Email address</label><input id="profile-email" type="email" value="${email}" autocomplete="email" readonly></div>
          <div class="field"><label for="profile-phone">Phone number</label><input id="profile-phone" name="phone" type="tel" value="${phone}" maxlength="30" autocomplete="tel"></div>
          <div id="profile-message" aria-live="polite"></div><button class="btn btn-primary" type="submit">Save changes</button>
        </form>
      </div>
    </div></main>`);
  }
}
