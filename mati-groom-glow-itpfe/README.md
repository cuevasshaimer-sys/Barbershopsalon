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
5. Copy `.env.example` to `.env` and set the database credentials and session secret.
6. Install dependencies:
   `npm install`
7. (Optional) Create the first administrator in PowerShell:
   ```powershell
   $env:BOOTSTRAP_ADMIN_EMAIL = Read-Host "Administrator email"
   $securePassword = Read-Host "Initial administrator password" -AsSecureString
   $env:BOOTSTRAP_ADMIN_PASSWORD = [System.Net.NetworkCredential]::new("", $securePassword).Password
   npm run create-admin
   Remove-Item Env:BOOTSTRAP_ADMIN_EMAIL, Env:BOOTSTRAP_ADMIN_PASSWORD
   ```
   Use a strong password. The command refuses to overwrite an existing account or create a second administrator.
8. Add or refresh synthetic test data:
   `npm run seed`
9. Start development mode:
   `npm run dev`
10. Open `http://localhost:3000`.

## Locator and shop-owner workflow

- The home page and shop directory show approved barbershops and salons alongside an interactive Mati City map.
- Shop owners select a map pin, set opening and closing times, add services, and record total and available chairs when submitting a listing.
- Owners can update walk-in chair availability from their dashboard without sending the whole listing back for review.
- Owners can optionally enable home-service requests, set a service area and travel fee, and respond to customer requests from their dashboard.
- Customers can request an at-home service from approved participating shops, track its status, and cancel a request before it is completed.
- The first administrator is provisioned with the one-time `npm run create-admin` command; public registration cannot grant administrator access.
- New or edited business listings remain hidden until an administrator approves them. Rejected listings include the administrator's review note.
- The interactive map and map tiles require an internet connection. Shop search and address listings remain available if the map service cannot load.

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
