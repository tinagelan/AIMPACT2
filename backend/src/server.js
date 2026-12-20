import { createServer } from "node:http";
import { handler } from "./app.js";

const port = Number(process.env.PORT) || 4000;

createServer(handler).listen(port, () => {
  console.log(`backend listening on port ${port}`);
});
