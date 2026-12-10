import fs from "fs";
import path from "path";

import { DEFAULT_DESTINATION_EMAIL, handleContactRequest } from "../../shared/contact.ts";

// Netlify reads these from the site's environment variables; the .env fallback
// keeps local runs (`npm run dev`, which loads this module through the Vite
// plugin in vite.config.ts) working without exporting anything. ContactConfig
// takes only the from-*address*: the mail's display name is the visitor's own.
function readEnvValue(key: string): string {
  if (process.env[key]) return process.env[key] as string;
  try {
    const envPath = path.resolve(process.cwd(), ".env");
    if (fs.existsSync(envPath)) {
      const match = fs.readFileSync(envPath, "utf-8").match(new RegExp(`^\\s*${key}\\s*=\\s*(.*)`, "m"));
      if (match && match[1]) {
        return match[1].trim().replace(/^["']|["']$/g, "");
      }
    }
  } catch {
    // ignore
  }
  return "";
}

export const handler = async (event: { httpMethod: string; body: string | null }) => {
  if (event.httpMethod !== "POST") {
    return {
      statusCode: 405,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ error: "Method Not Allowed. Please use POST." }),
    };
  }

  const result = await handleContactRequest(event.body, {
    apiKey: readEnvValue("RESEND_API_KEY"),
    fromEmail: readEnvValue("CONTACT_FROM_EMAIL"),
    destinationEmail: readEnvValue("DESTINATION_EMAIL") || DEFAULT_DESTINATION_EMAIL,
  });

  return {
    statusCode: result.statusCode,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(result.payload),
  };
};
