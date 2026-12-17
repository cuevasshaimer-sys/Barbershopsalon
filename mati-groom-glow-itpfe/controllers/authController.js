import bcrypt from "bcrypt";
import { pool } from "../config/database.js";

const safeUser = ({ id, name, email, phone, role, created_at }) => ({ id, name, email, phone, role, created_at });

export async function register(req, res, next) {
  try {
    const { name, email, phone = "", password, role = "customer", termsAccepted } = req.body;
    if (!name?.trim() || !email?.includes("@") || !password || password.length < 8) {
      return res.status(400).json({ error: "Name, valid email, and an 8-character password are required." });
    }
    if (!["customer", "owner"].includes(role)) return res.status(400).json({ error: "Invalid account type." });
    if (termsAccepted !== true) return res.status(400).json({ error: "Terms acceptance is required." });
    const [existing] = await pool.execute("SELECT id FROM users WHERE email = ?", [email.trim().toLowerCase()]);
    if (existing.length) return res.status(409).json({ error: "Email is already registered." });
    const passwordHash = await bcrypt.hash(password, 10);
    const [result] = await pool.execute(
      "INSERT INTO users (name,email,phone,password_hash,role) VALUES (?,?,?,?,?)",
      [name.trim(), email.trim().toLowerCase(), phone.trim(), passwordHash, role]
    );
    res.status(201).json({ id: result.insertId, message: "Registration successful." });
  } catch (error) { next(error); }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: "Email and password are required." });
    const [rows] = await pool.execute("SELECT * FROM users WHERE email = ?", [email.trim().toLowerCase()]);
    if (!rows.length || !(await bcrypt.compare(password, rows[0].password_hash))) {
      return res.status(401).json({ error: "Invalid email or password." });
    }
    req.session.user = safeUser(rows[0]);
    res.json({ user: req.session.user });
  } catch (error) { next(error); }
}

export function logout(req, res) {
  req.session.destroy(() => {
    res.clearCookie("connect.sid");
    res.status(204).end();
  });
}

export function me(req, res) {
  res.json({ user: req.session?.user || null });
}

export async function updateProfile(req, res, next) {
  try {
    const { name, phone } = req.body;
    if (!name?.trim()) return res.status(400).json({ error: "Name is required." });
    await pool.execute("UPDATE users SET name = ?, phone = ? WHERE id = ?", [name.trim(), phone || "", req.session.user.id]);
    req.session.user.name = name.trim();
    req.session.user.phone = phone || "";
    res.json({ user: req.session.user });
  } catch (error) { next(error); }
}
