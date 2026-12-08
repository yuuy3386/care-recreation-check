import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // スマホ実機から同じWi-Fi経由（http://192.168.x.x:3000）で開発サーバーを開けるようにする。
  // 未設定だと開発用JSがブロックされ、画面は出てもタップに反応しない。本番（Vercel）には影響しない。
  allowedDevOrigins: ["192.168.*.*"],
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
