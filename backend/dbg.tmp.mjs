import express from "express";
import { createBodyParsers } from "./src/middleware/body-parser.js";
import { errorHandler, describeError } from "./src/middleware/error-handler.js";
import { configureLogger } from "./src/utils/logger.js";
configureLogger({ level: "silent" });

const app = express();
app.use(createBodyParsers({ jsonBodyLimit: "100kb" }).json);
app.post("/x", (req, res) => res.json({ got: req.body }));
app.use((err, req, res, next) => {
  console.log(
    "ERR type:",
    err.type,
    "status:",
    err.status,
    "name:",
    err.name,
    "code:",
    err.code,
  );
  console.log("describe:", describeError(err));
  next(err);
});
app.use(errorHandler);

const server = app.listen(0, async () => {
  const url = `http://127.0.0.1:${server.address().port}/x`;
  const response = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: "{",
  });
  console.log("status", response.status, await response.text());
  server.close();
});
