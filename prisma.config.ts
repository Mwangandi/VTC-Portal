import * as dotenv from "dotenv";
import * as path from "path";

// Load environment variables from Root and subfolders
dotenv.config();
dotenv.config({ path: path.resolve(process.cwd(), "vtc-nest", ".env") });

import { defineConfig } from "prisma/config";

const rawUrl = process.env["DATABASE_URL"] || "file:./vtc-nest/data/vtc_local.db";
const cleanUrl = rawUrl.replace(/^["']|["']$/g, "");

export default defineConfig({
  schema: "vtc-nest/prisma/schema.prisma",
  migrations: {
    path: "vtc-nest/prisma/migrations",
  },
  datasource: {
    url: cleanUrl,
  },
});
