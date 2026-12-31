const env = require("../config/env");

function securityHeaders(req, res, next) {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader(
    "Permissions-Policy",
    "camera=(), microphone=(), geolocation=()"
  );
  res.setHeader("Cross-Origin-Opener-Policy", "same-origin");

  if (env.nodeEnv === "production") {
    res.setHeader(
      "Strict-Transport-Security",
      "max-age=15552000; includeSubDomains"
    );
  }

  next();
}

function buildCorsOptions(allowedOrigins = []) {
  const allowSet = new Set(allowedOrigins.map((o) => o.replace(/\/+$/, "")));

  return (req, callback) => {
    const origin = req.headers.origin;
    const host = req.headers["x-forwarded-host"] || req.headers.host;
    const proto = req.headers["x-forwarded-proto"] || req.protocol || "https";

    if (!origin) {
      return callback(null, { origin: true, credentials: true });
    }

    const normalized = origin.replace(/\/+$/, "");
    const sameHost = host && (normalized === `${proto}://${host}` || normalized === `https://${host}` || normalized === `http://${host}`);

    if (
      sameHost ||
      process.env.STRICT_CORS !== "true" ||
      allowSet.size === 0 ||
      allowSet.has(normalized) ||
      /^https:\/\/[a-z0-9-]+\.vercel\.app$/i.test(normalized)
    ) {
      return callback(null, {
        origin: true,
        credentials: true,
        methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
        allowedHeaders: ["Content-Type", "Authorization"],
      });
    }

    const err = new Error("Not allowed by CORS");
    err.statusCode = 403;
    return callback(err);
  };
}

module.exports = {
  securityHeaders,
  buildCorsOptions,
};
