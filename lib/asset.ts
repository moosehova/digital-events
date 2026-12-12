// Prefix files in /public with the site's base path (needed on <user>.github.io/<repo>).
export const asset = (path: string) => `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}${path}`;
