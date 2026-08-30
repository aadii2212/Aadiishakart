import Coupon from "../models/coupon.model.js";
import Order from "../models/order.model.js";
import Cart from "../models/cart.model.js";
import { stripe } from "../lib/stripe.js";

function normalizeCartProduct(product) {
	if (product.product) return product.product;
	if (product.productId) return { ...product, _id: product.productId };
	return product;
}

function getProductId(productData) {
	return productData._id || productData.id || productData.productId;
}

export const createCheckoutSession = async (req, res) => {

	if (!stripe) return res.status(500).json({ message: "Stripe not configured on server" });

	try {
		const { products, couponCode } = req.body;

		if (!Array.isArray(products) || products.length === 0) {
			return res.status(400).json({ error: "Invalid or empty products array" });
		}

		let totalAmount = 0;

		const lineItems = products.map((product) => {
			const productData = normalizeCartProduct(product);
			const price = Number(productData.price);
			if (!Number.isFinite(price)) {
				throw new Error(`Invalid product price for item ${productData.name || getProductId(productData) || "unknown"}`);
			}
			const quantity = Number(product.quantity) || 1;
			const amount = Math.round(price * 100); // stripe expects cents
			totalAmount += amount * quantity;

			return {
				price_data: {
					currency: "usd",
					product_data: {
						name: productData.name,
						images: [productData.image],
					},
					unit_amount: amount,
				},
				quantity,
			};
		});

		let coupon = null;
		if (couponCode) {
			coupon = await Coupon.findOne({ code: couponCode, userId: req.user._id, isActive: true });
			if (coupon) {
				totalAmount -= Math.round((totalAmount * coupon.discountPercentage) / 100);
			}
		}

		const session = await stripe.checkout.sessions.create({
			payment_method_types: ["card"],
			line_items: lineItems,
			mode: "payment",
			success_url: `${process.env.CLIENT_URL}/purchase-success?session_id={CHECKOUT_SESSION_ID}`,
			cancel_url: `${process.env.CLIENT_URL}/purchase-cancel`,
			discounts: coupon
				? [
						{
							coupon: await createStripeCoupon(coupon.discountPercentage),
						},
				  ]
				: [],
			metadata: {
				userId: req.user._id.toString(),
				couponCode: couponCode || "",
				products: JSON.stringify(
					products.map((p) => {
						const productData = normalizeCartProduct(p);
						return {
							productId: getProductId(productData),
							quantity: p.quantity,
							price: productData.price,
						};
					})
				),
			},
		});

		if (totalAmount >= 20000) {
			await createNewCoupon(req.user._id);
		}
		res.status(200).json({ id: session.id, url: session.url, totalAmount: totalAmount / 100 });
	} catch (error) {
		console.error("Error processing checkout:", error);
		res.status(500).json({ message: "Error processing checkout", error: error.message });
	}
};

export const checkoutSuccess = async (req, res) => {
	if (!stripe) return res.status(500).json({ message: "Stripe not configured on server" });
	try {
		const { sessionId } = req.body;
		const session = await stripe.checkout.sessions.retrieve(sessionId);

		if (session.payment_status === "paid") {
			if (session.metadata.couponCode) {
				await Coupon.findOneAndUpdate(
					{
						code: session.metadata.couponCode,
						userId: session.metadata.userId,
					},
					{
						isActive: false,
					}
				);
			}

			const existingOrder = await Order.findOne({ stripeSessionId: sessionId });
			if (existingOrder) {
				return res.status(200).json({
					success: true,
					message: "Order already exists for this Stripe session.",
					orderId: existingOrder._id,
				});
			}

			// create a new Order
			const products = JSON.parse(session.metadata.products);
			const newOrder = new Order({
				user: session.metadata.userId,
				products: products.map((product) => ({
					product: product.productId || product.id,
					quantity: product.quantity,
					price: product.price,
				})),
				totalAmount: session.amount_total / 100, // convert from cents to dollars,
				paymentType: "card",
				paid: true,
				stripeSessionId: sessionId,
				status: "paid",
			});

			await newOrder.save();
			await Cart.deleteMany({ user: session.metadata.userId });

			res.status(200).json({
				success: true,
				message: "Payment successful, order created, and coupon deactivated if used.",
				orderId: newOrder._id,
			});
		}
	} catch (error) {
		console.error("Error processing successful checkout:", error);
		res.status(500).json({ message: "Error processing successful checkout", error: error.message });
	}
};

export const createCodOrder = async (req, res) => {
	try {
		const { products, couponCode } = req.body;

		if (!Array.isArray(products) || products.length === 0) {
			return res.status(400).json({ error: "Invalid or empty products array" });
		}

		let totalAmount = 0;
		let coupon = null;
		const orderProducts = products.map((product) => {
			const productData = normalizeCartProduct(product);
			const productId = getProductId(productData);
			if (!productId) {
				throw new Error(`Invalid product id for item ${productData.name || productData._id || "unknown"}`);
			}
			const price = Number(productData.price);
			if (!Number.isFinite(price)) {
				throw new Error(`Invalid product price for item ${productData.name || productData._id || "unknown"}`);
			}
			const quantity = Number(product.quantity) || 1;
			totalAmount += price * quantity;

			return {
				product: productId,
				quantity,
				price,
			};
		});
		if (couponCode) {
			coupon = await Coupon.findOne({ code: couponCode, userId: req.user._id, isActive: true });
			if (coupon) {
				totalAmount -= (totalAmount * coupon.discountPercentage) / 100;
			}
		}

		const newOrder = new Order({
			user: req.user._id,
			products: orderProducts,
			totalAmount,
			paymentType: "cod",
			status: "pending",
			paid: false,
		});

		await newOrder.save();
		await Cart.deleteMany({ user: req.user._id });

		if (totalAmount >= 20000) {
			await createNewCoupon(req.user._id);
		}

		if (coupon) {
			coupon.isActive = false;
			await coupon.save();
		}

		res.status(200).json({
			success: true,
			message: "Cash on delivery order placed successfully.",
			orderId: newOrder._id,
		});
	} catch (error) {
		console.error("Error placing COD order:", error);
		res.status(500).json({ message: "Error placing cash on delivery order", error: error.message });
	}
};

async function createStripeCoupon(discountPercentage) {
	if (!stripe) throw new Error("Stripe not configured");
	const coupon = await stripe.coupons.create({
		percent_off: discountPercentage,
		duration: "once",
	});

	return coupon.id;
}

async function createNewCoupon(userId) {
	await Coupon.findOneAndDelete({ userId });

	const newCoupon = new Coupon({
		code: "GIFT" + Math.random().toString(36).substring(2, 8).toUpperCase(),
		discountPercentage: 10,
		expirationDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
		userId: userId,
	});

	await newCoupon.save();

	return newCoupon;
}
