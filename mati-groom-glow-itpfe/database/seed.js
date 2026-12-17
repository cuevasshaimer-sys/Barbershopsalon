import bcrypt from "bcrypt";
import mysql from "mysql2/promise";
import dotenv from "dotenv";

dotenv.config();

const connection = await mysql.createConnection({
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "mati_groom_glow",
  multipleStatements: true
});

await connection.execute("INSERT IGNORE INTO categories (name, description) VALUES (?, ?), (?, ?)",
  ["Barbershop", "Traditional and modern men's grooming services", "Salon", "Hair, beauty, and grooming services"]);

const password = await bcrypt.hash("Test1234!", 10);
const accounts = [
  ["TEST Customer", "test.customer@example.com", "09000000001", "customer"],
  ["TEST Shop Owner", "test.owner@example.com", "09000000002", "owner"],
  ["TEST Administrator", "test.admin@example.com", "09000000003", "admin"]
];

for (const [name, email, phone, role] of accounts) {
  await connection.execute(
    "INSERT IGNORE INTO users (name,email,phone,password_hash,role) VALUES (?,?,?,?,?)",
    [name, email, phone, password, role]
  );
}

const [[owner]] = await connection.execute("SELECT id FROM users WHERE email = 'test.owner@example.com'");
const [[barberCategory]] = await connection.execute("SELECT id FROM categories WHERE name = 'Barbershop'");

await connection.execute(
  `INSERT IGNORE INTO shops (owner_id,category_id,name,description,address,barangay,phone,opening_hours,latitude,longitude,total_chairs,available_chairs,status,rejection_reason)
   VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,NULL)`,
  [owner.id, barberCategory.id, "TEST Grooming Studio Mati", "Synthetic demonstration listing for software testing only.",
   "Synthetic test address - Mati City, Davao Oriental", "TEST Barangay", "09000000010", "09:00-18:00", 6.9538, 126.2165, 4, 2, "approved"]
);
await connection.execute(
  `UPDATE shops SET opening_hours='09:00-18:00',latitude=6.9538,longitude=126.2165,total_chairs=4,available_chairs=2,
   home_service_available=1,home_service_area='Mati City',home_service_fee=50
   WHERE name='TEST Grooming Studio Mati'`
);

const [[shop]] = await connection.execute("SELECT id FROM shops WHERE name = 'TEST Grooming Studio Mati'");
await connection.execute(
  "INSERT IGNORE INTO services (shop_id,name,description,price,duration_minutes) VALUES (?,?,?,?,?)",
  [shop.id, "TEST Haircut", "Synthetic service record", 150, 30]
);
await connection.end();
console.log("Seed completed. Synthetic test accounts use the password Test1234!");
