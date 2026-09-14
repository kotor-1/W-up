import { createReadStream, existsSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize } from "node:path";

const root = process.cwd();
const port = Number(process.env.PORT || 4173);
const types = { ".css": "text/css", ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".svg": "image/svg+xml", ".webmanifest": "application/manifest+json" };

createServer((request, response) => {
  const pathname = decodeURIComponent(new URL(request.url, `http://${request.headers.host}`).pathname);
  const requested = normalize(join(root, pathname));
  const safePath = requested.startsWith(root) && existsSync(requested) && statSync(requested).isFile()
    ? requested
    : join(root, "index.html");
  response.setHeader("Content-Type", `${types[extname(safePath)] || "application/octet-stream"}; charset=utf-8`);
  response.setHeader("Cache-Control", "no-cache");
  createReadStream(safePath).pipe(response);
}).listen(port, () => {
  console.log(`W-up is running at http://localhost:${port}`);
});
