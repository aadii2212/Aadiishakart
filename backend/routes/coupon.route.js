import express from 'express';
import { createCoupon, getCoupon, validateCoupon} from '../controllers/coupon.controller.js';
import { protectRoute, adminRoute } from '../middleware/auth.middleware.js';


const router = express.Router();

router.post("/", protectRoute, adminRoute, createCoupon);
router.get("/", protectRoute, getCoupon);
router.get("/validate", protectRoute, validateCoupon);

export default router;