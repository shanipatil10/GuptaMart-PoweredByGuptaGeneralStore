
/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "financialsamachar.com",
      },
    ],
  },
};

export default nextConfig;
