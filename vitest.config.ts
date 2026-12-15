import { cloudflareTest } from "@cloudflare/vitest-plugin";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [
    cloudflareTest({
      main: "./src/index.ts",
      miniflare: {
        compatibilityDate: "2026-12-12",
        compatibilityFlags: ["nodejs_compat"],
        durableObjects: {
          FORMULA_BOARD_DO: {
            className: "FormulaBoardDO",
            useSQLite: true
          }
        },
        bindings: {
          INDEXNOW_KEY: "0123456789abcdef0123456789abcdef",
          APP_NAME: "ClearCast for monday.com",
          APP_VERSION: "1.0.0",
          AI_MODEL: "@cf/meta/llama-3.3-70b-instruct-fp8-fast",
          MONTHLY_TOKEN_QUOTA: "250000"
        }
      }
    })
  ]
});
