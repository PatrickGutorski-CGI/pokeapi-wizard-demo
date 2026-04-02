import { createApp } from "./app";

const app = createApp();
const port = Number(process.env.PORT ?? 3001);

console.log(`Pokemon Wizard API listening on http://localhost:${port}`);

Bun.serve({
  fetch: app.fetch,
  port,
});
