import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Exclui Prisma e bcrypt do bundle do Edge — só rodam em Node.js
  serverExternalPackages: ["@prisma/client", "bcryptjs"],

  // Permite imagens de domínios externos (logos de tenants)
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**",
      },
    ],
  },

  // Headers de segurança básicos
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Frame-Options",           value: "DENY"                        },
          { key: "X-Content-Type-Options",    value: "nosniff"                     },
          { key: "Referrer-Policy",            value: "strict-origin-when-cross-origin" },
        ],
      },
    ];
  },
};

export default nextConfig;
