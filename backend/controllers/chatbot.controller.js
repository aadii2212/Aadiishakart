import Product from "../models/product.model.js";

const faqAnswers = [
  {
    keywords: ["shipping", "delivery"],
    answer:
      "We offer fast nationwide shipping. Most orders are delivered within 3-7 business days, and you can track your purchase from the checkout confirmation page.",
  },
  {
    keywords: ["return", "refund", "exchange"],
    answer:
      "Returns are accepted within 14 days of delivery for eligible items. Please make sure the product is unused and in original condition before requesting a refund or exchange.",
  },
  {
    keywords: ["coupon", "discount", "promo", "code"],
    answer:
      "You can apply coupons on the cart page. If you have a valid code, enter it there and your discount will be applied automatically.",
  },
  {
    keywords: ["payment", "checkout", "pay"],
    answer:
      "We accept major payment methods at checkout. If you run into any issues, please refresh the page and try again or contact support for help.",
  },
];

function findFaqAnswer(message) {
  for (const faq of faqAnswers) {
    if (faq.keywords.some((keyword) => message.includes(keyword))) {
      return faq.answer;
    }
  }
  return null;
}

function formatProductSummary(products) {
  if (!products.length) {
    return "I couldn't find any matching products right now.";
  }

  const topNames = products.slice(0, 3).map((product) => `${product.name} ($${product.price})`);
  return `Here are a few top matches: ${topNames.join(", ")}.
You can visit the category page for more details.`;
}

export const handleChat = async (req, res) => {
  try {
    const { message } = req.body;
    if (!message || typeof message !== "string") {
      return res.status(400).json({ answer: "Please send a text question for the assistant." });
    }

    const text = message.trim().toLowerCase();
    const products = await Product.find({}).lean();
    const categoryMap = {};
    products.forEach((product) => {
      categoryMap[product.category.toLowerCase()] = product.category;
    });
    const categories = Object.keys(categoryMap);

    const faqAnswer = findFaqAnswer(text);
    if (faqAnswer) {
      return res.json({ answer: faqAnswer });
    }

    if (text.includes("recommend") || text.includes("suggest") || text.includes("featured")) {
      const featuredProducts = products.filter((product) => product.isFeatured);
      return res.json({
        answer:
          featuredProducts.length > 0
            ? `I recommend these featured items: ${formatProductSummary(featuredProducts)}`
            : "I don't have featured item recommendations right now, but you can browse our categories for the latest products.",
      });
    }

    const categoryMatch = categories.find((category) => text.includes(category));
    if (categoryMatch) {
      const categoryProducts = products.filter((product) => product.category.toLowerCase() === categoryMatch);
      const categoryName = categoryMap[categoryMatch] || categoryMatch;
      return res.json({
        answer:
          categoryProducts.length > 0
            ? `I found ${categoryProducts.length} items in the ${categoryName} category. ${formatProductSummary(categoryProducts)}`
            : `I couldn't find any products in the ${categoryName} category right now.`,
        link: `/category/${encodeURIComponent(categoryMatch)}`,
        linkText: `View ${categoryName} category`,
      });
    }

    const productMatches = products.filter((product) => text.includes(product.name.toLowerCase()));
    if (productMatches.length > 0) {
      return res.json({
        answer: `I found these matching products: ${formatProductSummary(productMatches)}`,
      });
    }

    const priceRequest = ["price", "cheapest", "expensive", "cost", "budget", "under", "over"].some((keyword) => text.includes(keyword));
    if (priceRequest) {
      const sorted = [...products].sort((a, b) => a.price - b.price);
      const cheapest = sorted[0];
      const expensive = sorted[sorted.length - 1];
      return res.json({
        answer: `Our lowest-priced product is ${cheapest.name} for $${cheapest.price}. Our highest-priced item is ${expensive.name} for $${expensive.price}. Let me know if you want something in a specific category or price range!`,
      });
    }

    if (text.includes("help") || text.includes("what can you do") || text.includes("how") || text.includes("need")) {
      return res.json({
        answer:
          "I can help you find product categories, suggest featured items, answer shipping/returns questions, and tell you how to apply coupons. Ask me about jeans, shoes, bags, or any product topic.",
      });
    }

    return res.json({
      answer:
        "I'm here to help with product recommendations, categories, shipping, returns, coupons, and checkout. Try asking for a category like jeans, shoes, or jackets, or ask for featured product suggestions.",
    });
  } catch (error) {
    console.error("Chatbot error:", error.message);
    res.status(500).json({ answer: "Sorry, I couldn't process your message. Please try again." });
  }
};
