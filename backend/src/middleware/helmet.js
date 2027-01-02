/**
 * Helmet security headers.
 *
 * The API only serves JSON, so the defaults are kept with two adjustments:
 *
 *   - `crossOriginResourcePolicy` is set to `cross-origin` so the separate
 *     frontend origin can read API responses.
 *   - `contentSecurityPolicy` is set to a restrictive `default-src 'none'`
 *     policy so a browser that opens an API URL directly refuses to load
 *     anything from it.
 *
 * `X-Powered-By` is removed by Helmet. HSTS is only sent over HTTPS, which
 * Helmet handles automatically.
 */
import helmet from "helmet";

export function buildHelmetOptions() {
  return {
    crossOriginResourcePolicy: { policy: "cross-origin" },
    // The API only serves JSON. A restrictive policy ensures a browser that
    // opens an API URL directly refuses to run scripts or load resources
    // from it.
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'none'"],
        baseUri: ["'none'"],
        formAction: ["'none'"],
        frameAncestors: ["'none'"],
      },
    },
  };
}

export function createHelmet() {
  return helmet(buildHelmetOptions());
}

export const securityHeaders = createHelmet();
export default securityHeaders;
