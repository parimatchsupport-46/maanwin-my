import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { resolve } from "node:path";

const root = process.cwd();

export default defineConfig({
  plugins: [react()],
  appType: "mpa",
  server: {
    host: "0.0.0.0",
    port: 8081,
    allowedHosts: true,
  },
  preview: {
    host: "0.0.0.0",
    port: 8081,
    allowedHosts: true,
  },
  build: {
    rollupOptions: {
      input: {
        home: resolve(root, "index.html"),
        mailbox: resolve(root, "mailbox/index.html"),
        about: resolve(root, "about/index.html"),
        terms: resolve(root, "terms/index.html"),
        deposit: resolve(root, "deposit/index.html"),
        withdrawal: resolve(root, "withdrawal/index.html"),
        account: resolve(root, "account/index.html"),
        otherRequest: resolve(root, "other-request/index.html"),
        chat: resolve(root, "chat/index.html"),
        admin: resolve(root, "admin/index.html"),
      },
    },
  },
});
