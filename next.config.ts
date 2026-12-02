import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  experimental: {
    serverActions: {
      // 게시글 첨부 파일(최대 4MB)과 글 내용을 함께 받을 수 있도록 기본 1MB에서 늘렸습니다.
      bodySizeLimit: "5mb",
    },
  },
};

export default nextConfig;
