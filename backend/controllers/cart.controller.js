import Cart from "../models/cart.model.js";

export const addToCart = async (req, res) => {
    try {
        const { productId, quantity = 1 } = req.body;
        const userId = req.user._id;

        // Check if the product is already in the cart
        const existingCartItem = await Cart.findOne({ user: userId, product: productId });
        if (existingCartItem) {
            existingCartItem.quantity += quantity;
            await existingCartItem.save();
            return res.status(200).json({ message: "Product quantity updated in cart", cartItem: existingCartItem });
        } else {
            const cartItem = new Cart({ user: userId, product: productId, quantity });
            await cartItem.save();
            return res.status(201).json({ message: "Product added to cart", cartItem });
        }
    } catch (error) {
        console.error("Error adding to cart:", error.message);
        res.status(500).json({ message: "Internal server error" });
    }
};

export const removeAllFromCart = async (req, res) => {
    try {
        const userId = req.user._id;
        await Cart.deleteMany({ user: userId });
        res.status(200).json({ message: "All products removed from cart" });
    } catch (error) {
        console.error("Error removing from cart:", error.message);
        res.status(500).json({ message: "Internal server error" });
    }   
};

export const updateQuantity = async (req, res) => {
    try {
        const { id } = req.params;
        const { quantity } = req.body;
        const userId = req.user._id;
        const cartItem = await Cart.findOne({ _id: id, user: userId });
        if (!cartItem) {
            return res.status(404).json({ message: "Cart item not found" });
        }
        cartItem.quantity = quantity;
        await cartItem.save();
        res.status(200).json({ message: "Cart item quantity updated", cartItem });
    }   
    catch (error) {
        console.error("Error updating cart item quantity:", error.message);
        res.status(500).json({ message: "Internal server error" });
    }
};

export const getCartProducts = async (req, res) => {
    try {
        const userId = req.user._id;    
        const cartItems = await Cart.find({ user: userId }).populate("product");
        res.status(200).json(cartItems);
    }
    catch (error) {
        console.error("Error fetching cart products:", error.message);
        res.status(500).json({ message: "Internal server error" });
    }
};
