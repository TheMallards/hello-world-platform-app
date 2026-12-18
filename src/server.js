import http from "node:http";

const port = Number(process.env.PORT) || 8080;

const server = http.createServer((req, res) => {
  // Ignore any query string when matching the path
  const path = new URL(req.url, "http://localhost").pathname;

  if (path === "/") {
    res.writeHead(200, { "Content-Type": "text/plain" });
    res.end("Hello World\n");
  } else if (path === "/healthz") {
    // Used by the Kubernetes readiness and liveness probes
    res.writeHead(200, { "Content-Type": "text/plain" });
    res.end("ok\n");
  } else {
    res.writeHead(404, { "Content-Type": "text/plain" });
    res.end("Not Found\n");
  }
});

server.listen(port, () => {
  console.log(`listening on port ${port}`);
});

// Kubernetes stops pods with SIGTERM. Node running as PID 1 ignores it by
// default, so without this the pod waits out the full grace period.
function shutdown(signal) {
  console.log(`${signal} received, shutting down`);
  server.close(() => process.exit(0));
  // Keep-alive connections would otherwise hold close() open
  server.closeIdleConnections();
  // Give in-flight requests a few seconds, then exit anyway
  setTimeout(() => process.exit(1), 5000).unref();
}

process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
