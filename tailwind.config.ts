import type { Config } from "tailwindcss";
const config: Config = { content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"], theme: { extend: { colors: { ink: "#09090f", panel: "#11111b", line: "#242436", violet: "#8565ff" }, boxShadow: { glow: "0 0 45px rgba(133,101,255,.18)" } } }, plugins: [] };
export default config;
