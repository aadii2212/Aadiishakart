import Coupon from "../models/coupon.model.js";

export const createCoupon = async (req, res) => {
	try {
		const { code, discountPercentage, expirationDate, userId } = req.body;

		if (!code || discountPercentage === undefined || !expirationDate) {
			return res.status(400).json({ message: "Missing required fields" });
		}

		const existingCoupon = await Coupon.findOne({ code });
		if (existingCoupon) {
			return res.status(400).json({ message: "Coupon code already exists" });
		}

		const coupon = await Coupon.create({
			code,
			discountPercentage,
			expirationDate,
			userId: userId || null,
			isActive: true,
		});

		res.status(201).json(coupon);
	} catch (error) {
		console.error("Error creating coupon:", error);
		res.status(500).json({ message: "Server error" });
	}
};

export const getCoupon = async (req, res) => {
    try {
        const coupon = await Coupon.findOne({ userId: req.user._id, isActive: true});
        res.json(coupon || null);
    } catch (error) {
        console.error("Error fetching coupon:", error);
        res.status(500).json({ message: "Server error" });
    }
};
 
export const validateCoupon = async (req, res) => {
    try {
        const { code } = req.query;
        const coupon = await Coupon.findOne({code:code, isActive: true});
        
        if(!coupon) {
            return res.status(404).json({ message: "Coupon not found" });
        }

        if(coupon.expirationDate < new Date()) {
            coupon.isActive = false;
            await coupon.save();    
            return res.status(400).json({ message: "Coupon has expired" });
        }

        res.json({
            message: "Coupon is valid",
            code: coupon.code,
            discountPercentage: coupon.discountPercentage,
            expirationDate: coupon.expirationDate
        });
    } catch (error) {
        console.error("Error validating coupon:", error);
        res.status(500).json({ message: "Server error" });
    }
};