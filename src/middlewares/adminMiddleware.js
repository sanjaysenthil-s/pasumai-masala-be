const adminMiddleWare = (req, res, next) => {
  try {
    if (req.role !== "ADMIN") {
      return res.status(403).json({
        success: false,
        message: "Access denied. Admin privileges required.",
      });
    }
    next();
  } catch (error) {
    next(error);
  }
};

module.exports = adminMiddleWare;
