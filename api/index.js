const app = require("../server");

function withApiPrefix(url) {
  if (!url) return "/api";
  const queryIndex = url.indexOf("?");
  const pathname = queryIndex === -1 ? url : url.slice(0, queryIndex);
  const query = queryIndex === -1 ? "" : url.slice(queryIndex);

  if (pathname === "/api" || pathname.startsWith("/api/")) {
    return pathname + query;
  }

  const normalized = pathname.startsWith("/") ? pathname : `/${pathname}`;
  if (normalized === "/" || normalized === "/index") {
    return `/api${query}`;
  }

  return `/api${normalized}${query}`;
}

module.exports = (req, res) => {
  const original =
    req.headers["x-forwarded-uri"] ||
    req.headers["x-invoke-path"] ||
    req.originalUrl ||
    req.url;

  req.url = withApiPrefix(String(original));
  return app(req, res);
};
