import { pool } from "../config/database.js";

export async function ownerShops(req, res, next) {
  try {
    const [rows] = await pool.execute(
      `SELECT s.*,c.name AS category FROM shops s JOIN categories c ON c.id=s.category_id
       WHERE s.owner_id=? ORDER BY s.created_at DESC`, [req.session.user.id]);
    const [services] = await pool.execute(
      `SELECT services.* FROM services JOIN shops ON shops.id=services.shop_id
       WHERE shops.owner_id=? ORDER BY services.name`, [req.session.user.id]);
    const servicesByShop = new Map();
    for (const service of services) {
      if (!servicesByShop.has(service.shop_id)) servicesByShop.set(service.shop_id, []);
      servicesByShop.get(service.shop_id).push(service);
    }
    res.json({ shops: rows.map((shop) => ({ ...shop, services: servicesByShop.get(shop.id) || [] })) });
  } catch (error) { next(error); }
}

export async function pendingShops(req, res, next) {
  try {
    const [rows] = await pool.execute(
      `SELECT s.*,c.name AS category,u.name AS owner_name,u.email AS owner_email
       FROM shops s JOIN categories c ON c.id=s.category_id JOIN users u ON u.id=s.owner_id
       WHERE s.status='pending' ORDER BY s.created_at ASC`);
    res.json({ shops: rows });
  } catch (error) { next(error); }
}

export async function approveShop(req, res, next) {
  try {
    const [result] = await pool.execute("UPDATE shops SET status='approved',rejection_reason=NULL WHERE id=?", [req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ error: "Shop not found." });
    res.json({ message: "Shop approved." });
  } catch (error) { next(error); }
}

export async function rejectShop(req, res, next) {
  try {
    const reason = req.body.reason?.trim();
    if (!reason) return res.status(400).json({ error: "A rejection reason is required." });
    const [result] = await pool.execute("UPDATE shops SET status='rejected',rejection_reason=? WHERE id=?", [reason,req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ error: "Shop not found." });
    res.json({ message: "Shop rejected." });
  } catch (error) { next(error); }
}

export async function adminStats(req, res, next) {
  try {
    const [[counts]] = await pool.execute(
      `SELECT
       (SELECT COUNT(*) FROM users) AS users,
       (SELECT COUNT(*) FROM shops) AS shops,
       (SELECT COUNT(*) FROM shops WHERE status='pending') AS pending,
       (SELECT COUNT(*) FROM shops WHERE status='approved') AS approved,
       (SELECT COUNT(*) FROM reviews) AS reviews,
       (SELECT COUNT(*) FROM home_service_requests) AS homeServiceRequests,
       (SELECT COUNT(*) FROM home_service_requests WHERE status='requested') AS pendingHomeServiceRequests`);
    res.json({ stats: counts });
  } catch (error) { next(error); }
}

export async function users(req, res, next) {
  try {
    const [rows] = await pool.execute("SELECT id,name,email,phone,role,created_at FROM users ORDER BY created_at DESC");
    res.json({ users: rows });
  } catch (error) { next(error); }
}

export async function categories(req, res, next) {
  try {
    const [rows] = await pool.execute("SELECT * FROM categories ORDER BY name");
    res.json({ categories: rows });
  } catch (error) { next(error); }
}
