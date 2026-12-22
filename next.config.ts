import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: { formats: ["image/avif", "image/webp"], qualities: [75, 85] },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
        ],
      },
      // Vercel names downloads after the file, which overrides the link's
      // download attribute. "inline" keeps Open PDF opening in the browser.
      ...["Resume", "Transcript"].map((doc) => ({
        source: `/${doc.toLowerCase()}.pdf`,
        headers: [
          { key: "Content-Disposition", value: `inline; filename="Malik_Hashir_Shakeel_${doc}.pdf"` },
        ],
      })),
    ];
  },
};

export default nextConfig;
