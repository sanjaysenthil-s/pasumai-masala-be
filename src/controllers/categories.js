const Categories = require("../models/category.model");
const { isValidName } = require("../utils/validation");
const { generateSlug } = require("../utils/helper");

const getCategories = async (req, res, next) => {
  try {
    const result = await Categories.find({
      isActive: true,
    });
    res.status(200).json({
      success: true,
      message: "Categories fetched successfully",
      categories: result,
    });
  } catch (error) {
    next(error);
  }
};

const createCategories = async (req, res, next) => {
  try {
    const { name, description, image } = req.body;
    const isValid = isValidName(name);
    if (!isValid) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid category name and slug",
      });
    }
    const slug = generateSlug(name);
    const createCategorey = new Categories({
      name: name,
      slug: slug,
      description: description,
      image: image,
    });
    await createCategorey.save();
    res.status(201).json({
      success: true,
      message: "Categories data saved successfully",
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCategories,
  createCategories,
};
