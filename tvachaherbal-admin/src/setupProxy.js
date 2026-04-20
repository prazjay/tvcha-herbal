const { createProxyMiddleware } = require('http-proxy-middleware')

const target = process.env.REACT_APP_BACKEND_URL || 'http://127.0.0.1:4002'

module.exports = function (app) {
  app.use(
    '/api',
    createProxyMiddleware({
      target,
      changeOrigin: true,
    })
  )
  app.use(
    '/health',
    createProxyMiddleware({
      target,
      changeOrigin: true,
    })
  )
}
