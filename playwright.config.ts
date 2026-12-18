import {defineConfig} from "@playwright/test";
export default defineConfig({testDir:"./tests/browser",workers:1,use:{baseURL:"http://localhost:3187",channel:"chrome"},webServer:{command:"node node_modules/next/dist/bin/next dev --port 3187",url:"http://localhost:3187",reuseExistingServer:!process.env.CI,env:{ASSISTANT_E2E:'1',ASSISTANT_ORIGIN:"http://localhost:3187"}}});
