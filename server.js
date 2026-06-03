const fs = require("node:fs");
const http = require("node:http");
const path = require("node:path");
const { createOperationsApi } = require("./server/operationsApi.js");

const appRoot = __dirname;
const distDir = path.join(appRoot, "dist");
const indexHtml = path.join(distDir, "index.html");
const port = Number(process.env.PORT || 3001);
const api = createOperationsApi();

const mimeTypes = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".ico": "image/x-icon",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
};

const readRequestBody = (request) =>
  new Promise((resolve, reject) => {
    const chunks = [];

    request.on("data", (chunk) => {
      chunks.push(chunk);
    });

    request.on("end", () => {
      const rawBody = Buffer.concat(chunks).toString("utf8");

      if (!rawBody) {
        resolve({});
        return;
      }

      try {
        resolve(JSON.parse(rawBody));
      } catch (error) {
        reject(error);
      }
    });

    request.on("error", reject);
  });

const sendJson = (response, result) => {
  response.writeHead(result.status, {
    "Access-Control-Allow-Credentials": "true",
    "Access-Control-Allow-Headers": "Authorization, Content-Type, X-Requested-With",
    "Access-Control-Allow-Methods": "GET, POST, PATCH, OPTIONS",
    "Access-Control-Allow-Origin": "*",
    ...result.headers,
  });

  if (result.status === 204) {
    response.end();
    return;
  }

  response.end(JSON.stringify(result.body, null, 2));
};

const sendStaticFile = (request, response) => {
  if (!fs.existsSync(indexHtml)) {
    response.writeHead(503, {
      "Content-Type": "text/plain; charset=utf-8",
    });
    response.end("Build output not found. Run npm run build before npm start.");
    return;
  }

  const requestUrl = new URL(request.url, `http://${request.headers.host || "localhost"}`);
  const normalizedPath = requestUrl.pathname.replace(/^\/medical\/?/, "/");
  const safePath = path
    .normalize(decodeURIComponent(normalizedPath))
    .replace(/^(\.\.[/\\])+/, "");
  const filePath = path.join(distDir, safePath === "/" ? "index.html" : safePath);
  const targetPath = fs.existsSync(filePath) && fs.statSync(filePath).isFile()
    ? filePath
    : indexHtml;
  const extension = path.extname(targetPath);

  response.writeHead(200, {
    "Content-Type": mimeTypes[extension] || "application/octet-stream",
  });
  fs.createReadStream(targetPath).pipe(response);
};

const server = http.createServer(async (request, response) => {
  const requestUrl = new URL(request.url, `http://${request.headers.host || "localhost"}`);

  if (requestUrl.pathname.startsWith("/api/")) {
    try {
      const body = await readRequestBody(request);
      const result = await api.handle({
        body,
        headers: request.headers,
        method: request.method,
        url: requestUrl.pathname + requestUrl.search,
      });
      sendJson(response, result);
    } catch (error) {
      sendJson(response, {
        body: {
          error: error instanceof Error ? error.message : "Unexpected API error",
        },
        headers: {
          "Content-Type": "application/json",
        },
        status: 500,
      });
    }

    return;
  }

  sendStaticFile(request, response);
});

server.listen(port, "0.0.0.0", () => {
  console.log(`Medical Device Operations Platform listening on http://localhost:${port}/medical/`);
  console.log(`API health check: http://localhost:${port}/api/health`);
});
