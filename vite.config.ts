import { defineConfig, loadEnv, type Plugin, type ViteDevServer } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import type { IncomingMessage, ServerResponse } from "http";
import { componentTagger } from "lovable-tagger";

/** The shared handler as it arrives from `ssrLoadModule`. */
type ContactHandler = (
  body: string,
  config: { apiKey: string; fromEmail: string; destinationEmail: string },
) => Promise<{ statusCode: number; payload: unknown }>;

/**
 * `POST /api/contact` during `npm run dev`: the same shared handler the Worker
 * runs in production, so the contact form works locally without a second
 * process. Environment values win over `.env`, which is what keeps the E2E
 * suite hermetic — it sets `process.env` before booting this server.
 */
function contactDevApiPlugin(env: Record<string, string>): Plugin {
  const read = (key: string) => (process.env[key] ?? env[key] ?? "").trim();

  return {
    name: "contact-dev-api",
    configureServer(server: ViteDevServer) {
      server.middlewares.use((req: IncomingMessage, res: ServerResponse, next: () => void) => {
        if (req.url !== "/api/contact" || req.method !== "POST") {
          next();
          return;
        }

        let body = "";
        req.on("data", (chunk: Buffer) => {
          body += chunk.toString();
        });
        req.on("end", async () => {
          res.setHeader("Content-Type", "application/json");
          try {
            const mod = (await server.ssrLoadModule("./shared/contact.ts")) as {
              handleContactRequest: ContactHandler;
            };
            const result = await mod.handleContactRequest(body, {
              apiKey: read("RESEND_API_KEY"),
              fromEmail: read("CONTACT_FROM_EMAIL"),
              destinationEmail: read("DESTINATION_EMAIL"),
            });
            res.statusCode = result.statusCode;
            res.end(JSON.stringify(result.payload));
          } catch (err: unknown) {
            res.statusCode = 500;
            res.end(JSON.stringify({ error: "Dev server error", details: String(err) }));
          }
        });
      });
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  /* The empty prefix loads every key, not just the VITE_-prefixed ones. */
  const env = loadEnv(mode, process.cwd(), "");

  return {
    server: {
      host: "0.0.0.0",
      port: 8080,
    },
    plugins: [
      react(),
      contactDevApiPlugin(env),
      mode === "development" && componentTagger(),
    ].filter(Boolean),
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },
  };
});
