import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "WakiliAI — Intelligent Legal Assistant",
    short_name: "WakiliAI",
    description:
      "AI-powered Kenyan & East African legal research, verbatim Constitutions, LSK Senior Counsel & legal aid directory, drafting studio, and case diary.",
    start_url: "/",
    display: "standalone",
    background_color: "#f8f7f3",
    theme_color: "#0f6b52",
    orientation: "portrait-primary",
    icons: [
      {
        src: "/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
