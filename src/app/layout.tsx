import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "SyncForge — Code together. Share everything.", description: "Real-time developer collaboration by SharnX." };
export default function RootLayout({children}:{children:React.ReactNode}) { return <html lang="en"><body>{children}</body></html>; }
