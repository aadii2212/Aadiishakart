

import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import path from "path";

import authRoutes from "./routes/auth.route.js";
import productRoutes from "./routes/product.route.js";
import cartRoutes from "./routes/cart.route.js";
import couponRoutes from "./routes/coupon.route.js";
import paymentRoutes from "./routes/payment.route.js";
import analyticsRoutes from "./routes/analytics.route.js";
import chatRoutes from "./routes/chatbot.route.js";
import orderRoutes from "./routes/order.route.js";
import Order from "./models/order.model.js";

import { connectDB } from "./lib/db.js";

dotenv.config();

const dns = await import('dns');    
dns.setServers(['1.1.1.1', '8.8.8.8']);

const app = express();
const PORT = process.env.PORT || 5000;

const __dirname = path.resolve();

const allowedOrigins = [
  process.env.CLIENT_URL || "http://localhost:5173",
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "http://localhost:5174",
  "http://127.0.0.1:5174",
];

const corsOptions = {
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error(`Origin ${origin} not allowed by CORS`));
    }
  },
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  credentials: true,
  optionsSuccessStatus: 200,
};

app.use(cors(corsOptions));
app.options(/.*/, cors(corsOptions));
app.use(express.json({ limit: "10mb" })); // allows you to parse the body of the request
app.use(cookieParser());

app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/coupons", couponRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use("/api/chat", chatRoutes);

if (process.env.NODE_ENV === "production") {
	app.use(express.static(path.join(__dirname, "/frontend/dist")));
	app.get(/.*/, (req, res) => {
//app.get("*", (req, res) => {
		res.sendFile(path.resolve(__dirname, "frontend", "dist", "index.html"));
	});
}

const hasDuplicateStripeSessionIds = async () => {
	const duplicates = await Order.aggregate([
		{ $match: { stripeSessionId: { $exists: true, $ne: null } } },
		{ $group: { _id: "$stripeSessionId", count: { $sum: 1 } } },
		{ $match: { count: { $gt: 1 } } },
		{ $limit: 1 },
	]);
	return duplicates.length > 0;
};

const syncOrderIndexes = async () => {
	try {
		if (await hasDuplicateStripeSessionIds()) {
			console.warn(
				"Skipping stripeSessionId unique index sync because duplicate stripeSessionId values exist. Clean duplicates before re-enabling the index."
			);
			return;
		}

		await Order.collection.dropIndex("stripeSessionId_1").catch((err) => {
			if (err.codeName !== "IndexNotFound" && err.code !== 27) {
				throw err;
			}
		});
		await Order.syncIndexes();
		console.log("Order indexes synced successfully.");
	} catch (error) {
		if (error.codeName === "CannotCreateIndex") {
			console.error(
				"Cannot create stripeSessionId index. Verify there are no duplicate stripeSessionId values and that your MongoDB user has index creation permissions.",
				error
			);
		} else {
			console.error("Error syncing Order indexes:", error);
		}
	}
};

const startServer = async () => {
	await connectDB();
	await syncOrderIndexes();
	app.listen(PORT, () => {
		console.log("Server is running on http://localhost:" + PORT);
	});
};

startServer();
