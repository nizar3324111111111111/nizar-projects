const express = require("express");
const {
  getAllUsers,
  updateUserRole,
  deleteUser,
  getSalesAnalytics,
} = require("../../controllers/admin/users-controller");
const {
  authMiddleware,
  adminMiddleware,
} = require("../../controllers/auth/auth-controller");

const router = express.Router();

router.use(authMiddleware, adminMiddleware);

router.get("/get", getAllUsers);
router.put("/update-role/:id", updateUserRole);
router.delete("/delete/:id", deleteUser);
router.get("/analytics", getSalesAnalytics);

module.exports = router;

