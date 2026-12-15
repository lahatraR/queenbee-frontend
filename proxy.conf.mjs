// Dev server proxy: the browser calls /api on localhost:4200 and the
// request is forwarded to the backend. Same origin, so the HttpOnly
// refresh cookie works without CORS. Override with API_URL.
export default {
  '/api': {
    target: process.env.API_URL ?? 'http://localhost:8080',
    secure: false,
    changeOrigin: false,
  },
};
