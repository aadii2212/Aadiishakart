import mongoose from "mongoose";

const orderSchema = new mongoose.Schema(
	{
		user: {
			type: mongoose.Schema.Types.ObjectId,
			ref: "User",
			required: true,
		},
		products: [
			{
				product: {
					type: mongoose.Schema.Types.ObjectId,
					ref: "Product",
					required: true,
				},
				quantity: {
					type: Number,
					required: true,
					min: 1,
				},
				price: {
					type: Number,
					required: true,
					min: 0,
				},
			},
		],
		totalAmount: {
			type: Number,
			required: true,
			min: 0,
		},
		paymentType: {
			type: String,
			enum: ["card", "cod"],
			default: "card",
		},
		status: {
			type: String,
			enum: ["pending", "paid", "processing", "shipped", "delivered", "cancelled"],
			default: "pending",
		},
		paid: {
			type: Boolean,
			default: false,
		},
		stripeSessionId: {
			type: String,
			default: undefined,
		},
	},
	{ timestamps: true }
);

orderSchema.index(
	{ stripeSessionId: 1 },
	{ unique: true, partialFilterExpression: { stripeSessionId: { $exists: true, $ne: null } } }
);

const Order = mongoose.model("Order", orderSchema);

export default Order;
