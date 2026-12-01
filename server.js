import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
const app = express(), PORT = Number(process.env.PORT || 8787);
const TMDB_TOKEN = process.env.TMDB_READ_ACCESS_TOKEN || "";
const root = path.dirname(fileURLToPath(import.meta.url));
app.get("/api/health", (_req, res) => res.json({ ok: true, tmdbConfigured: Boolean(TMDB_TOKEN) }));
app.use("/api/tmdb", async (req, res) => {
 if (!TMDB_TOKEN) return res.status(503).json({ error: "TMDB proxy is not configured" });
 const pathPart = req.originalUrl.replace(/^\/api\/tmdb/, "");
 if (!/^\/[a-zA-Z0-9/_-]+$/.test(pathPart.split("?")[0])) return res.status(400).json({ error: "Invalid TMDB path" });
 const upstream = new URL("https://api.themoviedb.org/3" + pathPart);
 try {
  const response = await fetch(upstream, { headers: { Authorization: `Bearer ${TMDB_TOKEN}`, accept: "application/json" } });
  res.status(response.status).type("application/json").send(await response.text());
 } catch { res.status(502).json({ error: "TMDB upstream unavailable" }); }
});
if (process.env.NODE_ENV === "production") app.use(express.static(path.join(root, "dist")));
app.listen(PORT, "0.0.0.0", () => console.log(`XZ API server listening on ${PORT}`));