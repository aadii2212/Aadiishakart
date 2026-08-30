import Stripe from "stripe";
import dotenv from "dotenv";

dotenv.config();

let stripe = null;
if (process.env.STRIPE_SECRET_KEY) {
	stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
} else {
	console.warn("STRIPE_SECRET_KEY not set; Stripe functionality will be disabled in dev mode.");
}

export { stripe };
