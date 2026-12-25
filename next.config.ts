import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Un archivo de la raiz que no existe (/llms.txt) caia en [lang] y daba 500.
  // afterFiles corre despues de buscar en public/ y antes de las rutas dinamicas.
  async rewrites() {
    return {
      beforeFiles: [],
      afterFiles: [{ source: "/:archivo([^/]+\\.[a-z0-9]+)", destination: "/api/no-existe" }],
      fallback: [],
    };
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
    ],
  },
};

export default nextConfig;
