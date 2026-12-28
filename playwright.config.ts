import { defineConfig, devices } from "@playwright/test";
import { existsSync } from "node:fs";

// الفحص التلقائي: بيبني الموقع ويشغّله زي ما رح يشتغل عالاستضافة، وبيفحصه بكروم على لابتوب وعلى جوال.
// التشغيل: npm test  (لازم قاعدة البيانات المحلية تكون شغّالة، شوفي .env.example)
// على جيت هب ما في .env.local: الرابط بيجي من إعدادات الفحص (.github/workflows/tests.yml)
if (existsSync(".env.local")) process.loadEnvFile(".env.local");

const PORT = 3200;

export default defineConfig({
  testDir: "e2e",
  timeout: 60_000,
  fullyParallel: true,
  reporter: [["list"]],
  use: { baseURL: `http://localhost:${PORT}`, channel: "chrome", locale: "ar" },
  projects: [
    { name: "laptop", use: { viewport: { width: 1440, height: 900 } }, testIgnore: /account/ },
    { name: "phone", use: { ...devices["Pixel 7"], channel: "chrome" }, testIgnore: /account/ },
    // زيارة كاملة بتكتب بقاعدة البيانات، فبتشتغل بعد ما يخلصوا الباقيين عشان ما تخربط فحص لوح المشاركات
    { name: "visit", use: { viewport: { width: 1440, height: 900 } }, testMatch: /account/, dependencies: ["laptop", "phone"] },
  ],
  webServer: {
    command: `npm run build && npm run start -- --port ${PORT}`,
    url: `http://localhost:${PORT}`,
    timeout: 240_000,
    reuseExistingServer: false,
  },
});
