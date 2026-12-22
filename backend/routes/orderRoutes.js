import express from "express";
import { cancelMyOrder, getMyOrders, placeOrder } from "../controllers/orderController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/", protect, placeOrder);
router.get("/my", protect, getMyOrders);
router.put("/:orderId/cancel", protect, cancelMyOrder);

export default router;
