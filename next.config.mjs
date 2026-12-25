const dev = process.env.NODE_ENV === "development"

// Everything the site loads is its own. Inline scripts and styles stay allowed:
// Next.js, the theme switch and the animations need them, and nonces would force
// every page to render per request.
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ")

const securityHeaders = Object.entries({
  "Content-Security-Policy": contentSecurityPolicy,
  "Strict-Transport-Security": "max-age=63072000",
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=()",
}).map(([key, value]) => ({ key, value }))

export default {
  poweredByHeader: false,
  outputFileTracingIncludes: {
    "/resume/pdf": ["./assets/fonts/*.woff"],
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }]
  },
}
