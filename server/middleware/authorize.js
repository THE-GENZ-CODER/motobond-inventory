
const permissions = {
  Admin: [
    "dashboard",
    "inventory",
    "products",
    "vendors",
    "stockReceiving",
    "tapeCutting",
    "stockHistory",
    "purchaseHistory",
    "settings"
  ],

  Employee: [
    "inventory",
    "stockReceiving",
    "tapeCutting",
    "stockHistory"
  ]
};

const authorize = (requiredPermission) => {
  return (req, res, next) => {
    const role = req.headers["x-user-role"];

    if (!role || !permissions[role]) {
      return res.status(401).json({
        message: "Unauthorized: Invalid or missing role."
      });
    }

    if (!permissions[role].includes(requiredPermission)) {
      return res.status(403).json({
        message: "Forbidden: You do not have permission."
      });
    }

    req.user = { role };

    next();
  };
};

module.exports = authorize;
