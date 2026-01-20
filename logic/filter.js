module.exports = function filterItems(products, baseItem, constraints) {
  return products.filter(item => {
    return (
      item.category !== baseItem.category &&
      item.gender === baseItem.gender &&
      item.price <= constraints.budget
    );
  });
};
