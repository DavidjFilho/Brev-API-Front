import { app } from "./app.js";
import { env } from "./config/env.js";

const port = env.APP_PORT;

app.listen({ port, host: "0.0.0.0" }).then(() => {
  app.log.info(`HTTP server running on port ${port}`);
});

