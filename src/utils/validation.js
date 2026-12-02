const isValidCategories = (name, slug) => {
  return (
    typeof name === "string" &&
    typeof slug === "string" &&
    name.trim().length > 0 &&
    slug.trim().length > 0
  );
};

const isValidProducts = (name, slug, productType) => {
  return (
    typeof name === "string" &&
    typeof slug === "string" &&
    name.trim().length > 0 &&
    slug.trim().length > 0 &&
    ["own_brand", "sourced"].includes(productType)
  );
};

const isValidProductVariant = (slug) => {
  return typeof slug === "string" && slug.trim().length > 0;
};
module.exports = {
  isValidCategories,
  isValidProducts,
  isValidProductVariant,
};
