const scoreItem = require("./score");



/**
 * Wearable fashion accessories (positive list)
 */
const WEARABLE_ACCESSORY_KEYWORDS = [
  "ring",
  "pendant",
  "necklace",
  "bracelet",
  "watch",
  "earring",
  "cap",
  "hat",
  "belt",
  "sunglasses",
  "scarf",
  "wallet"
];

/**
 * Non-wearable lifestyle keywords (negative list)
 */
const NON_WEARABLE_KEYWORDS = [
  "tumbler",
  "bottle",
  "mug",
  "cup",
  "plush",
  "toy",
  "keychain",
  "key chain",
  "lip",
  "skincare",
  "cream",
  "candle",
  "figurine",
  "vinyl",
  "shaker",
  "pillow",
  "blanket"
];

function isCleanProduct(p) {
  return (
    typeof p.id === "string" &&
    typeof p.title === "string" &&
    p.id.length < 40 &&
    !p.id.includes(" ")
  );
}

function isWearableAccessory(p) {
  if (p.category !== "accessory") return false;

  const title = p.title.toLowerCase();

  const matchesWearable = WEARABLE_ACCESSORY_KEYWORDS.some(k =>
    new RegExp(`\\b${k}\\b`).test(title)
  );

  const matchesNonWearable = NON_WEARABLE_KEYWORDS.some(k =>
    title.includes(k)
  );

  return matchesWearable && !matchesNonWearable;
}

function isWearableFashion(p) {
  return (
    p.category === "top" ||
    p.category === "bottom" ||
    p.category === "footwear" ||
    isWearableAccessory(p)
  );
}


module.exports = function recommend(products, baseItem, constraints) {
  const budget = constraints.budget;

  // 1️⃣ Clean corrupted data
  const cleanProducts = products.filter(isCleanProduct);

  // 2️⃣ Strict wearable fashion filter
  const wearableProducts = cleanProducts.filter(isWearableFashion);

  const bottoms = wearableProducts.filter(
    p => p.category === "bottom" && p.gender === baseItem.gender
  );

  const footwear = wearableProducts.filter(
    p => p.category === "footwear" && p.gender === baseItem.gender
  );

  const accessories = wearableProducts.filter(
    p =>
      isWearableAccessory(p) &&
      p.gender === baseItem.gender &&
      p.price <= budget * 0.15
  );

  const outfits = [];

  for (const bottom of bottoms) {
    for (const shoe of footwear) {
      for (const accessory of accessories) {
        const totalPrice =
          baseItem.price + bottom.price + shoe.price + accessory.price;

        if (totalPrice > budget) continue;

        const score =
          (scoreItem(bottom, baseItem, constraints) +
            scoreItem(shoe, baseItem, constraints) +
            scoreItem(accessory, baseItem, constraints)) / 3;

        outfits.push({
          items: {
            top: baseItem,
            bottom,
            footwear: shoe,
            accessory
          },
          match_score: Number(score.toFixed(2))
        });
      }
    }
  }

  // 3️⃣ Non-wearable lifestyle add-ons (preserved, not deleted)
  const addOns = cleanProducts.filter(
    p =>
      p.category === "accessory" &&
      !isWearableAccessory(p) &&
      p.price <= budget * 0.2
  );

  return {
    outfits: outfits
      .sort((a, b) => b.match_score - a.match_score)
      .slice(0, 10),

    add_ons: addOns.slice(0, 5)
  };
};
