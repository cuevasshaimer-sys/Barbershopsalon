import { Router } from "express";
import { listShops, getShop, createShop, updateShop, updateShopAvailability, deleteShop } from "../controllers/shopController.js";
import { requireAuth } from "../middleware/authMiddleware.js";
import { requireRole } from "../middleware/roleMiddleware.js";
import { requireShopOwnership } from "../middleware/ownershipMiddleware.js";

const router = Router();
router.get("/shops", listShops);
router.get("/shops/:id", getShop);
router.post("/shops", requireAuth, requireRole("owner","admin"), createShop);
router.put("/shops/:id", requireAuth, requireRole("owner","admin"), requireShopOwnership, updateShop);
router.patch("/shops/:id/availability", requireAuth, requireRole("owner","admin"), requireShopOwnership, updateShopAvailability);
router.delete("/shops/:id", requireAuth, requireRole("owner","admin"), requireShopOwnership, deleteShop);
export default router;
