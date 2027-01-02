import express from "express";
import { createRequestLogger } from "./src/middleware/request-logger.js";
import { errorHandler } from "./src/middleware/error-handler.js";
import { configureLogger } from "./src/utils/logger.js";

const lines = [];
configureLogger({
  level: "info",
  json: true,
  stream: { write: (l) => lines.push(l) },
});

const app = express();
app.use(createRequestLogger({ enabled: true }));
app.post("/fail", () => {
  throw new Error("boom");
});
app.use(errorHandler);

const server = app.listen(0, async () => {
  const url = `http://127.0.0.1:${server.address().port}/fail`;
  const r = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: "{}",
  });
  console.log("status", r.status, await r.text());
  await new Promise((res) => setTimeout(res, 20));
  console.log("lines:\n" + lines.join(""));
  server.close();
});
