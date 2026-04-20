const { createProxyMiddleware } = require("http-proxy-middleware");

const backendUrl =
  process.env.REACT_APP_BACKEND_URL || "http://127.0.0.1:4002";

module.exports = function (app) {
  // Proxy /api/* to backend. Path may be stripped to /products etc.; add /api so backend receives /api/products
  app.use(
    "/api",
    createProxyMiddleware({
      target: backendUrl,
      changeOrigin: true,
      secure: false,
      pathRewrite: { "^/": "/api/" }, // Ensure backend receives /api/products, /api/hero-posters, etc.
    })
  );
  app.use(
    "/health",
    createProxyMiddleware({
      target: backendUrl,
      changeOrigin: true,
      secure: false,
      pathRewrite: { ".*": "/health" }, // Forward to /health (path may be stripped)
    })
  );
};
