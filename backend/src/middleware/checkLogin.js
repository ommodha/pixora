export function checkLogin(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      error: "AUTH_REQUIRED",
      message: "Please sign in to continue.",
    });
  }

  req.accessToken = authHeader.slice(7);
  next();
}
