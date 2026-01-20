module.exports = function scoreItem(item, baseItem, constraints) {
  let score = 0;

  if (item.style === baseItem.style) score += 0.4;
  if (item.color !== baseItem.color) score += 0.2;
  if (item.season.includes("all") || item.season.includes(constraints.season)) {
    score += 0.2;
  }
  if (item.price + baseItem.price <= constraints.budget) score += 0.2;

  return Math.min(score, 1);
};
