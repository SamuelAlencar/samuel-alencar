/** @type {import('next').NextConfig} */
const nextConfig = {
  distDir: process.env.ASSISTANT_E2E ? '.next-e2e' : '.next',
  outputFileTracingIncludes: { "/api/assistant": ["./.assistant/index.json"] },
  outputFileTracingExcludes: { "/*": ["./docs/**/*", "./Docs/**/*", "./.assistant/inventory.json", "./.assistant-approvals.json", "./.assistant/*.tmp", "./.env*"] },
  env: { NEXT_PUBLIC_CHAT_ENABLED: process.env.NEXT_STATIC_EXPORT === "true" ? "false" : "true" },
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || "",
  ...(process.env.NEXT_STATIC_EXPORT === "true" ? { output: "export", trailingSlash: true, images: { unoptimized: true } } : {}),
};

export default nextConfig;
