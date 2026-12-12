// Static export for GitHub Pages. BASE_PATH is "/digital-events" on <user>.github.io/digital-events,
// and empty once the custom domain (public/CNAME) is in use. The deploy workflow sets it.
const basePath = process.env.BASE_PATH || "";

/** @type {import('next').NextConfig} */
export default {
  output: "export",
  basePath,
  trailingSlash: true,
  images: { unoptimized: true },
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
};
