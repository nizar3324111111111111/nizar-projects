const express = require("express");
const {
  getAllCategories,
  addCategory,
  deleteCategory,
} = require("../../controllers/common/category-controller");
const {
  authMiddleware,
  adminMiddleware,
} = require("../../controllers/auth/auth-controller");

const router = express.Router();

router.get("/get", getAllCategories);
router.post("/add", authMiddleware, adminMiddleware, addCategory);
router.delete("/delete/:id", authMiddleware, adminMiddleware, deleteCategory);

module.exports = router;

