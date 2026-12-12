import { defineConfig } from "vite";
import { readFileSync } from "node:fs";
import { homedir } from "node:os";
export default defineConfig(({ command, mode }) => {
  const local = command === "serve" && mode === "personal";
  return {
    cacheDir: "node_modules/.vite-" + mode,
    base: command === "build" ? "/ktv-dai-dao-thoat/" : "/",
    publicDir: false,
    define: { __LOCAL__: JSON.stringify(local) },
    plugins: local
      ? [
          {
            name: "local-costume",
            configureServer(server) {
              const group = readFileSync(homedir() + "/.ktv-local/group.png");
              server.middlewares.use("/costume", (req, res) => {
                if (
                  !["127.0.0.1", "::1"].includes(
                    req.socket.remoteAddress || "",
                  ) ||
                  req.headers["sec-fetch-site"] !== "same-origin"
                ) {
                  res.writeHead(403).end();
                  return;
                }
                res
                  .writeHead(200, {
                    "Content-Type": "image/png",
                    "Cache-Control": "no-store",
                  })
                  .end(group);
              });
            },
          },
        ]
      : [],
  };
});
