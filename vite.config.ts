import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig({
  server: {
    host: "::",
    port: 3000,
  },
  plugins: [
    react(),
    {
      name: "suppress-ws-errors",
      configureServer(server) {
        const wss = (server as any).wss ?? (server as any)._wss;
        if (wss) {
          wss.on("connection", (ws: any) => {
            ws.on("error", (err: any) => {
              if (err.code === "WS_ERR_UNEXPECTED_RSV_1") return;
              console.error(err);
            });
          });
        }
      },
    },
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});