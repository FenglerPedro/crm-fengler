import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "Fengler CRM", description: "Gestão comercial inteligente para negócios." };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="pt-BR"><body>{children}</body></html>; }
