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
          MONTHLY_TOKEN_QUOTA: "250000",
          POLAR_CHECKOUT_PRO_URL: "https://buy.polar.sh/polar_cl_5mDPNkywMomK3lsPUqN21RVQ5ebULhx8WhkTk19vQOD",
          POLAR_CHECKOUT_ENTERPRISE_URL: "https://buy.polar.sh/polar_cl_PzYfmLRFPnxEtzZ1aFanGx9mJZ1qOENHiWMqr4LwNaU"
        }
      }
    })
  ]
});
