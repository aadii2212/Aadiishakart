import express from "express";

import { protectRoute, adminRoute } from "../middleware/auth.middleware.js";
import {
	createProduct,
	deleteProduct,
	getAllProducts,
	getFeaturedProducts,
	getProductsByCategory,
	getRecommendedProducts,
	toggleFeaturedProduct,
	updateProduct,
} from "../controllers/product.controller.js";

const router = express.Router();

router.get("/", getAllProducts);
router.get("/featured", getFeaturedProducts);
router.post("/", protectRoute, adminRoute, createProduct);
router.delete("/:id", protectRoute, adminRoute, deleteProduct);
router.patch("/:id", protectRoute, adminRoute, updateProduct);
router.get("/recommended", getRecommendedProducts);
router.get("/category/:category", getProductsByCategory);
router.patch("/featured/:id", protectRoute, adminRoute, toggleFeaturedProduct );

export default router;