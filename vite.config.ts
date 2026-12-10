import { defineConfig, type Plugin, type ViteDevServer } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import type { IncomingMessage, ServerResponse } from "http";
import { componentTagger } from "lovable-tagger";

function contactDevApiPlugin(): Plugin {
  return {
    name: "contact-dev-api",
    configureServer(server: ViteDevServer) {
      server.middlewares.use((req: IncomingMessage, res: ServerResponse, next: () => void) => {
        if (req.url === "/api/contact" && req.method === "POST") {
          let body = "";
          req.on("data", (chunk: Buffer) => {
            body += chunk.toString();
          });
          req.on("end", async () => {
            try {
              const mod = await server.ssrLoadModule("./netlify/functions/contact.ts");
              const response = await mod.handler({ httpMethod: "POST", body });
              res.setHeader("Content-Type", "application/json");
              res.statusCode = response.statusCode;
              res.end(response.body);
            } catch (err: unknown) {
              res.statusCode = 500;
              res.end(JSON.stringify({ error: "Dev server error", details: String(err) }));
            }
          });
          return;
        }
        next();
      });
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "0.0.0.0",
    port: 8080,
  },
  plugins: [
    react(),
    contactDevApiPlugin(),
    mode === "development" && componentTagger(),
  ].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
