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
