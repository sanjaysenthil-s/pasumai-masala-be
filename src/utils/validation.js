const isValidName = (name) => {
  return typeof name === "string" && name.trim().length > 0;
};

const isValidProductVariant = (slug) => {
  return typeof slug === "string" && slug.trim().length > 0;
};
module.exports = {
  isValidName,
  isValidProductVariant,
};
