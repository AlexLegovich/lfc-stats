import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // cacheComponents is off: all data is bundled with the site, there is nothing to cache.
  // Ant Design's Table calls Math.random() while rendering, which cacheComponents rejects.
  reactCompiler: true,
};

export default nextConfig;
