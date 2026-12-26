import { cloudflareTest } from "@cloudflare/vitest-plugin";
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    testTimeout: 15000
  },
  plugins: [
    cloudflareTest({
      main: "./src/index.ts",
      miniflare: {
        compatibilityDate: "2026-12-12",
        compatibilityFlags: ["nodejs_compat"],
        kvNamespaces: ["POLAR_ENTITLEMENTS"],
        durableObjects: {
          POLAR_BILLING: { className: "PolarBilling", useSQLite: true },
          FORMULA_BOARD_DO: {
            className: "FormulaBoardDO",
            useSQLite: true
          },
          CAST_ADVISOR: {
            className: "CastAdvisorAgent",
            useSQLite: true
          }
        },
        bindings: {
          POLAR_PRODUCT_PRO_ID: "10b36d7d-0661-406e-b67d-9a0172ce0648",
          POLAR_PRODUCT_ENTERPRISE_ID: "66678ca1-87f9-4a69-95d0-c51b6aa3d316",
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
