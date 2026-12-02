const Categories = require("../models/categorey.model");
const { isValidCategories } = require("../utils/validation");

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
    const { name, slug, description } = req.body;
    const isValid = isValidCategories(name, slug);
    if (!isValid) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid category name and slug",
      });
    }
    const createCategorey = new Categories({
      name: name,
      slug: slug,
      description: description,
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
