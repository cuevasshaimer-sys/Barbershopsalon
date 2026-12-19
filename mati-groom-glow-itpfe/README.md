# Mati Groom & Glow

Mati Groom & Glow is a MySQL-backed barbershop and salon locator for Mati City, Davao Oriental. It is built with HTML5, CSS3, vanilla JavaScript ES modules, Node.js, Express, bcrypt, express-session, and MySQL.

## Prerequisites

- Node.js 18 or newer
- MySQL 8 or newer

## Setup

1. Start MySQL.
2. Create the database and tables:
   `mysql -u root -p < database/schema.sql`
3. If you already have a Mati Groom & Glow database from an earlier version, apply the locator fields once:
   `mysql -u root -p mati_groom_glow < database/migrations/001_add_shop_locator_fields.sql`
   Do not run this migration after creating a fresh database from the updated schema.
4. If you have an existing database with the locator fields, add home-service requests once:
   `mysql -u root -p mati_groom_glow < database/migrations/002_add_home_service_requests.sql`
   Do not run this migration after creating a fresh database from the updated schema.
5. If you already have an existing database, add customer bookmarks once:
   `mysql -u root -p mati_groom_glow < database/migrations/003_add_bookmarks.sql`
   Do not run this migration after creating a fresh database from the updated schema.
6. If you already have an existing database, add the Shop Owner account approval field once:
   `mysql -u root -p mati_groom_glow < database/migrations/004_add_user_approval.sql`
   Do not run this migration after creating a fresh database from the updated schema.
7. If you already have an existing database, add separate user profile picture storage once:
   `mysql -u root -p mati_groom_glow < database/migrations/005_add_user_profile_image.sql`
   Do not run this migration after creating a fresh database from the updated schema.
8. If you already have an existing database, remove the old synthetic demo shop images once:
   `mysql -u root -p mati_groom_glow < database/migrations/006_remove_demo_shop_images.sql`
   Do not run this migration after creating a fresh database from the updated schema.
9. Copy `.env.example` to `.env` and set the database credentials and session secret.
10. Install dependencies:
    `npm install`
11. (Optional) Create the first administrator in PowerShell:
    ```powershell
    $env:BOOTSTRAP_ADMIN_EMAIL = Read-Host "Administrator email"
    $securePassword = Read-Host "Administrator password" -AsSecureString
    $env:BOOTSTRAP_ADMIN_PASSWORD = [System.Net.NetworkCredential]::new("", $securePassword).Password
    npm run create-admin
    Remove-Item Env:BOOTSTRAP_ADMIN_EMAIL, Env:BOOTSTRAP_ADMIN_PASSWORD
    ```
    Use a strong password. The command refuses to overwrite an existing account or create a second administrator.
12. Add or refresh synthetic test data:
    `npm run seed`
13. Start development mode:
    `npm run dev`
14. Open `http://localhost:3000`.

## Locator and shop-owner workflow

- The home page and shop directory show approved barbershops and salons alongside an interactive Mati City map.
- Shop owners select a map pin, set opening and closing times, add services, and record total and available chairs when submitting a listing.
- Owners can update walk-in chair availability from their dashboard without sending the whole listing back for review.
- Owners can optionally enable home-service requests, set a service area and travel fee, and respond to customer requests from their dashboard.
- Customers can request an at-home service from approved participating shops, track its status, and cancel a request before it is completed.
- The first administrator is provisioned with the one-time `npm run create-admin` command; public registration cannot grant administrator access.
- The login form has a "Log in as" selector with Customer and Shop Owner choices only. The single administrator account signs in with its administrator credentials without being listed as a public role choice.
- New Shop Owner registrations start with pending account status and cannot sign in until an administrator approves the account under Manage Users. Customers are active immediately.
- New or edited business listings remain hidden until an administrator approves them. Rejected listings include the administrator's review note.
- Owners can upload, preview, replace, and delete real shop photos from **Edit Listing → Shop photos** in their dashboard. Each photo belongs only to that shop's owner; JPG, JPEG, PNG, and WEBP files up to 5 MB each are supported (up to 8 photos per shop). Photos are stored in `uploads/shops`, served from `/uploads`, and persist across refresh and login.
- Shop details and directory cards use only the shop's own uploaded photos. When a shop has no uploads yet, a clean neutral placeholder is shown instead; no synthetic or randomly assigned images are used, and shop photos never become page backgrounds.
- Profile pictures are separate from shop photos. Owners and other account holders can preview, upload, replace, or remove a personal profile picture on **My Profile**; it is stored in `uploads/profiles` and in `users.profile_image`.
- The interactive map loads OpenStreetMap tiles through this app's cached `/api/map/tiles/{z}/{x}/{y}.png` proxy, with direct OpenStreetMap tile servers as fallbacks. If tiles are blocked or the network is offline, a built-in local Mati City overview map appears under the pins so searching, pin details, and the location picker still work. Shop search and address listings also remain available if the map library itself cannot load.

## Synthetic test accounts

The seed script uses `Test1234!` for clearly labeled test accounts:

- `test.customer@example.com` - customer
- `test.owner@example.com` - owner
- `test.admin@example.com` - administrator

These are test credentials and must not be presented as real verified accounts or businesses. The synthetic test shop is configured to accept home-service requests in Mati City so the customer and owner flows can be demonstrated end to end.

## Scripts

- `npm start` - run the server
- `npm run dev` - run with nodemon
- `npm run seed` - insert categories and synthetic test records without duplicate categories or accounts

## API testing

Open `tests/requests.http` in VS Code with a REST Client-compatible extension while the server is running.

## Activity 1 improvements (HTML5, CSS3, and ES6+ JavaScript)

Activity 1 reviewed and strengthened the existing frontend without changing the gold-and-brown Mati Groom & Glow theme or removing working features (login/registration, customer/owner/admin dashboards, shop listing/details, bookings and home-service requests, bookmarks, reviews, profile, and shop/profile photo management).

### HTML5
- All 11 pages in `public/` now use a readable HTML5 document structure with `<!DOCTYPE html>`, `lang="en"`, and consistent metadata in `<head>`.
- Added a unique `<meta name="description">` to every page, plus `theme-color` and `color-scheme` meta tags.
- Fixed nested `<main>` landmarks: the shared `#app` container is now a `<div>`, and each view renders exactly one `<main>` landmark (the home page now wraps its sections in `<main class="home-page">`).
- Added `<noscript>` fallback messages to every page.
- Added explicit `label for` / `id` pairs for the business-hours time inputs on the add/edit shop forms, and used a `.field-label` group heading instead of an unassociated `<label>`.
- Moved the inline spacing style in the profile heading into the `.profile-heading-copy` CSS class.

### CSS3
- Expanded `public/css/variables.css` into a documented design-token file: brand palette, text and surface colors, status colors, focus/translucent colors, spacing scale (`--space-1` to `--space-10`), radii, shadows, font stacks, and transition timings.
- Linked `variables.css` directly from every HTML page before `style.css` and removed the slower `@import` stylesheet chain.
- Replaced repeated hard-coded hex/rgba values with shared variables in `style.css`, `auth.css`, `footer.css`, `forms.css`, and `shops.css`.
- Added shared base styles for `.noscript-note` and `.field-label`; existing responsive breakpoints (desktop, tablet, mobile) and the original gold/espresso/cream/brown palette were preserved.

### Vanilla JavaScript and ES6+
- Kept vanilla ES modules only; no frontend frameworks were introduced.
- `api.js` now imports the shared `API_BASE` from `config.js`, uses destructuring and object rest/spread for options and headers, uses `async`/`await`, and returns friendly errors for network failures and non-JSON responses.
- `icons.js` builds star ratings with `Array.from(...).map(...).join("")` instead of a string-concatenation loop; removed the unused `clock2` icon.
- `model.js` uses `Object.entries(...).filter(...)` with destructuring to build shop query strings.
- `partials.js` uses object destructuring in `shopCard` and removes unused `formatHoursSafe`.
- `logic.js` escapes HTML with a shared entity lookup and an arrow function.
- Removed unused imports in `HomeView.js` and `ShopDetailsView.js`; updated `ShopFormView.js` time-input labels and kept its existing service/photo/map behavior.
- Existing ES6+ usage was reviewed and preserved: `let`/`const`, arrow functions, template literals, destructuring, spread/rest, `map`/`filter`/`reduce`, Promises with `async`/`await`, and `import`/`export`.

### Activity 1 testing
- Ran `node --check` on every file under `public/js/`.
- Ran headless Chrome checks against a local server: all 11 pages, unique title/description, single `<main>`, header/nav/footer, zero console errors/exceptions, internal link resolution, customer/owner/admin login redirects, client-side validation error, bookmark toggle and restore, add/edit shop label checks, guest profile redirect, and no horizontal overflow at 1440, 1024, 768, and 390 px.
- The existing Express routes and MySQL data were not modified.

## HTML5, CSS3, and ES6+ JavaScript features used

| Area | Features used in this project |
|---|---|
| HTML5 | `<!DOCTYPE html>`, `html lang`, `meta charset`, viewport, description, theme-color, semantic `header`, `nav`, `main`, `section`, `article`, `aside`, `footer`, `figure`/`figcaption`, `fieldset`/`legend`, `label for`/`id`, `alt`, `aria-*`, `loading="lazy"`, and `<noscript>`. |
| CSS3 | Custom properties (CSS variables), Flexbox, CSS Grid, media queries for desktop/tablet/mobile, `clamp()`, `min()`, `calc()`, `aspect-ratio`, `object-fit`, gradients, `backdrop-filter`, `box-shadow`, `transition`, `transform`, `:focus-visible`, `::before`/`::after`, and reduced-motion support. |
| JavaScript ES6+ | ES modules (`import`/`export`), `let`/`const`, arrow functions, template literals, object/array destructuring, spread/rest, default parameters, optional chaining, `Array.from`, `map()`, `filter()`, `reduce()`, `Object.entries()`, `URLSearchParams`, Promises with `async`/`await`, `try`/`catch` error handling, and classes. |
