const fs = require("fs");
const path = require("path");

const csvPath = path.join(__dirname, "../data/products.csv");
const jsonPath = path.join(__dirname, "../data/products.json");

const csv = fs.readFileSync(csvPath, "utf-8");
const lines = csv.split("\n").filter(Boolean);

const headers = lines[0].split(",");

function inferColor(text = "") {
  const colors = ["black", "white", "red", "green", "blue", "beige", "brown", "pink", "gray"];
  const lower = text.toLowerCase();
  return colors.find(c => lower.includes(c)) || "neutral";
}

function inferSeason(tags = "") {
  const t = tags.toLowerCase();
  if (t.includes("winter")) return ["winter"];
  if (t.includes("summer")) return ["summer"];
  return ["all"];
}

function inferStyle(tags = "") {
  const t = tags.toLowerCase();
  if (t.includes("street")) return "streetwear";
  if (t.includes("formal")) return "formal";
  return "casual";
}

function inferCategory(productType = "", sub = "") {
  const v = (productType + " " + sub).toLowerCase();
  if (v.includes("shirt") || v.includes("top")) return "top";
  if (v.includes("pant") || v.includes("trouser")) return "bottom";
  if (v.includes("shoe") || v.includes("sneaker")) return "footwear";
  if (v.includes("cap") || v.includes("socks") || v.includes("accessory")) return "accessory";
  return "accessory";
}

const products = lines.slice(1).map(line => {
  const values = line.split(",");
  const row = {};
  headers.forEach((h, i) => (row[h] = values[i] || ""));

  return {
    id: row.sku_id,
    title: row.title,
    category: inferCategory(row.product_type, row.sub_category),
    color: inferColor(row.title + " " + row.description),
    style: inferStyle(row.tags),
    season: inferSeason(row.tags),
    price: Number(row.lowest_price) || 4999,
    gender: row.gender?.toLowerCase() || "unisex",
    image: row.featured_image
  };
});

fs.writeFileSync(jsonPath, JSON.stringify(products, null, 2));
console.log("products.json generated from Google Sheets");
