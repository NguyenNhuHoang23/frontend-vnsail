const { createServer } = require("http");
const { parse } = require("url");
const next = require("next");

const port = parseInt(process.env.PORT || "3000", 10);
// NOTE: do not use process.env.HOSTNAME (Linux sets it to the machine name).
// On the server set APP_HOST=127.0.0.1 so only the reverse proxy can reach Node.
const hostname = process.env.APP_HOST || "0.0.0.0";
const dev = process.env.NODE_ENV !== "production";

const app = next({
  dev,
  hostname,
  port,
  dir: __dirname,
});
const handle = app.getRequestHandler();

app
  .prepare()
  .then(() => {
    createServer(async (req, res) => {
      try {
        const parsedUrl = parse(req.url, true);
        await handle(req, res, parsedUrl);
      } catch (err) {
        console.error("Error occurred handling", req.url, err);
        res.statusCode = 500;
        res.end("internal server error");
      }
    }).listen(port, hostname, () => {
      console.log(
        `> VNSAILS frontend ready on http://${hostname}:${port} (${dev ? "dev" : "production"})`,
      );
    });
  })
  .catch((err) => {
    console.error("Failed to start server:", err);
    process.exit(1);
  });
