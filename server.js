console.log("Starting server...");

const express = require("express");
const cors = require("cors");

const products = require("./data/products.json");
const recommend = require("./logic/recommend");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Outfit Recommendation API is running");
});

app.post("/recommend", (req, res) => {
  const { base_product_id, budget = 30000, season = "all" } = req.body;

  const baseItem = products.find(p => p.id === base_product_id);

  if (!baseItem) {
    return res.status(400).json({ error: "Invalid base_product_id" });
  }

  const result = recommend(products, baseItem, { budget, season });

  res.json({
    base_product: baseItem,
    outfits: result.outfits,
    add_ons: result.add_ons
  });
});

app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});
