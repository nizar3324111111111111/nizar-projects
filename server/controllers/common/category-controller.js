const Category = require("../../models/Category");

function toSlug(value) {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

const getAllCategories = async (req, res) => {
  try {
    const categories = await Category.find({}).sort({ label: 1 });
    res.status(200).json({
      success: true,
      data: categories,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Error fetching categories",
    });
  }
};

const addCategory = async (req, res) => {
  try {
    const { label, slug, description = "" } = req.body;
    if (!label || !String(label).trim()) {
      return res.status(400).json({
        success: false,
        message: "Category label is required",
      });
    }

    const normalizedSlug = toSlug(slug || label);
    if (!normalizedSlug) {
      return res.status(400).json({
        success: false,
        message: "Invalid category slug",
      });
    }

    const existing = await Category.findOne({ slug: normalizedSlug });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: "Category already exists",
      });
    }

    const category = await Category.create({
      label: String(label).trim(),
      slug: normalizedSlug,
      description: String(description || "").trim(),
    });

    res.status(201).json({
      success: true,
      data: category,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Error creating category",
    });
  }
};

const deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await Category.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Category not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Category deleted successfully",
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Error deleting category",
    });
  }
};

module.exports = { getAllCategories, addCategory, deleteCategory };

