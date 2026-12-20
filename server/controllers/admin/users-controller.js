const User = require("../../models/User");
const Order = require("../../models/Order");
const Product = require("../../models/Product");
const Category = require("../../models/Category");

const getAllUsers = async (req, res) => {
  try {
    const [users, orderStats] = await Promise.all([
      User.find({}).select("-password").sort({ _id: -1 }).lean(),
      Order.aggregate([
        {
          $group: {
            _id: "$userId",
            orderCount: { $sum: 1 },
            totalSpent: {
              $sum: {
                $cond: [
                  { $eq: ["$paymentStatus", "paid"] },
                  { $ifNull: ["$totalAmount", 0] },
                  0,
                ],
              },
            },
            lastOrderDate: { $max: "$orderDate" },
          },
        },
      ]),
    ]);

    const statsByUserId = new Map(
      orderStats.map((entry) => [String(entry._id), entry])
    );

    const enrichedUsers = users.map((user) => {
      const stats = statsByUserId.get(String(user._id));
      return {
        ...user,
        orderCount: stats?.orderCount || 0,
        totalSpent: stats?.totalSpent || 0,
        lastOrderDate: stats?.lastOrderDate || null,
      };
    });

    res.status(200).json({
      success: true,
      data: enrichedUsers,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Error fetching users",
    });
  }
};

const updateUserRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    if (!["user", "admin"].includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Role must be 'user' or 'admin'",
      });
    }

    if (String(req.user.id) === String(id) && role !== "admin") {
      return res.status(400).json({
        success: false,
        message: "You cannot remove your own admin role",
      });
    }

    const updated = await User.findByIdAndUpdate(
      id,
      { role },
      { new: true }
    ).select("-password");

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.status(200).json({
      success: true,
      data: updated,
      message: "User role updated successfully",
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Error updating user role",
    });
  }
};

const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    if (String(req.user.id) === String(id)) {
      return res.status(400).json({
        success: false,
        message: "You cannot delete your own account",
      });
    }

    const deleted = await User.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "User deleted successfully",
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Error deleting user",
    });
  }
};

const getSalesAnalytics = async (req, res) => {
  try {
    const [
      totalProducts,
      totalCategories,
      totalUsers,
      totalCustomers,
      orders,
      lowStockProducts,
    ] = await Promise.all([
      Product.countDocuments(),
      Category.countDocuments(),
      User.countDocuments(),
      User.countDocuments({ role: "user" }),
      Order.find({}).sort({ orderDate: -1 }).lean(),
      Product.find({ totalStock: { $lte: 5 } })
        .sort({ totalStock: 1 })
        .limit(8)
        .select("title category price salePrice totalStock image")
        .lean(),
    ]);

    const statusCounts = {};
    let totalRevenue = 0;
    let paidOrdersCount = 0;

    for (const order of orders) {
      const status = order.orderStatus || "pending";
      statusCounts[status] = (statusCounts[status] || 0) + 1;
      if (order.paymentStatus === "paid") {
        totalRevenue += Number(order.totalAmount || 0);
        paidOrdersCount += 1;
      }
    }

    const recentOrders = orders.slice(0, 5);

    res.status(200).json({
      success: true,
      data: {
        totalRevenue,
        paidOrdersCount,
        totalOrders: orders.length,
        totalProducts,
        totalCategories,
        totalUsers,
        totalCustomers,
        statusCounts,
        lowStockProducts,
        recentOrders,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Error fetching analytics",
    });
  }
};

module.exports = {
  getAllUsers,
  updateUserRole,
  deleteUser,
  getSalesAnalytics,
};

