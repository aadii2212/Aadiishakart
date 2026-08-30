import Order from "../models/order.model.js";

export const getAllOrders = async (req, res) => {
	try {
		const orders = await Order.find()
			.populate("user", "name email")
			.populate("products.product", "name price image")
			.sort({ createdAt: -1 });

		res.status(200).json({ orders });
	} catch (error) {
		console.error("Error fetching orders:", error);
		res.status(500).json({ message: "Error fetching orders", error: error.message });
	}
};

export const updateOrder = async (req, res) => {
	try {
		const order = await Order.findById(req.params.id);
		if (!order) return res.status(404).json({ message: "Order not found" });

		// Allow updating status
		if (req.body.status) {
			order.status = req.body.status;
			// if status indicates paid, set paid flag
			if (req.body.status === "paid") order.paid = true;
		}

		// Allow updating products array (price/quantity) and recalculate total
		if (Array.isArray(req.body.products)) {
			// expect items with { product, quantity, price }
			order.products = req.body.products.map((p) => ({
				product: p.product,
				quantity: p.quantity,
				price: p.price,
			}));
			order.totalAmount = order.products.reduce((sum, it) => sum + it.price * it.quantity, 0);
		}

		const updated = await order.save();
		const populated = await Order.findById(updated._id)
			.populate("user", "name email")
			.populate("products.product", "name price image");

		res.json(populated);
	} catch (error) {
		console.error("Error updating order:", error);
		res.status(500).json({ message: "Error updating order", error: error.message });
	}
};
