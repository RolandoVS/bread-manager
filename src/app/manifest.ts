import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "BreadManager",
    short_name: "Pan",
    description: "Control de pan de la cafetería",
    start_url: "/",
    display: "standalone",
    background_color: "#FBF6EE",
    theme_color: "#2B1D14",
    lang: "es",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
