import type { NextConfig } from "next";
import widths from "./tools/image-widths.json";

const nextConfig: NextConfig = {
  experimental: {
    agentUpgrade: "security",
  },

  // โฮสต์เป็นไฟล์ static (Cloudflare · docs/deploy-cloudflare.md) · redirect อยู่ public/_redirects
  output: "export",

  // static ไม่มีตัวย่อรูปตอนรัน · tools/resize-images.mjs ย่อไว้ก่อน loader แค่ชี้ไฟล์
  images: { loader: "custom", loaderFile: "./src/lib/image-loader.ts", ...widths },
};

export default nextConfig;
