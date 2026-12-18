import bcrypt from "bcrypt";
import { pool } from "../config/database.js";

const safeUser = ({ id, name, email, phone, role, account_status, created_at }) => ({ id, name, email, phone, role, account_status, created_at });
const roleLabels = { customer: "Customer", owner: "Shop Owner", admin: "Administrator" };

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
    const accountStatus = role === "owner" ? "pending" : "approved";
    const [result] = await pool.execute(
      "INSERT INTO users (name,email,phone,password_hash,role,account_status) VALUES (?,?,?,?,?,?)",
      [name.trim(), email.trim().toLowerCase(), phone.trim(), passwordHash, role, accountStatus]
    );
    res.status(201).json({
      id: result.insertId,
      accountStatus,
      message: role === "owner"
        ? "Shop Owner account created. Wait for administrator approval before signing in."
        : "Registration successful."
    });
  } catch (error) { next(error); }
}

export async function login(req, res, next) {
  try {
    const { email, password, role } = req.body;
    if (!email || !password) return res.status(400).json({ error: "Email and password are required." });
    if (role && !["customer", "owner"].includes(role)) {
      return res.status(400).json({ error: "Choose Customer or Shop Owner in Log in as." });
    }
    const [rows] = await pool.execute("SELECT * FROM users WHERE email = ?", [email.trim().toLowerCase()]);
    if (!rows.length || !(await bcrypt.compare(password, rows[0].password_hash))) {
      return res.status(401).json({ error: "Invalid email or password." });
    }
    const account = rows[0];
    const accountStatus = account.account_status || "approved";
    if (account.role === "owner" && accountStatus !== "approved") {
      return res.status(403).json({
        error: accountStatus === "rejected"
          ? "Your Shop Owner account was not approved. Please contact the administrator."
          : "Your Shop Owner account is awaiting administrator approval.",
        accountStatus
      });
    }
    if (account.role !== "admin" && role && account.role !== role) {
      const label = roleLabels[account.role] || "account";
      return res.status(403).json({ error: `This account is registered as ${label}. Choose ${label} in Log in as.` });
    }
    req.session.user = safeUser(account);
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
