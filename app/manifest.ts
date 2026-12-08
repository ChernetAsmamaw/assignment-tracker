import type { MetadataRoute } from "next";

// Lets phones and desktops install Pace as an app that opens full screen, without the browser around it.
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Pace: your AI study team",
    short_name: "Pace",
    description: "Plan your week, keep notes for each course and track internships, from your Quercus courses.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    display_override: ["standalone", "minimal-ui"],
    background_color: "#141210",
    theme_color: "#141210",
    categories: ["education", "productivity"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Today", url: "/", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
      { name: "Planner", url: "/plan", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
      { name: "Study", url: "/study", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
      { name: "Internships", url: "/careers", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
    ],
  };
}
