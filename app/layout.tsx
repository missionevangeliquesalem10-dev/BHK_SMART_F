// app/layout.tsx
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Sidebar from "../components/Sidebar";
import Header from "../components/Header";
import { AuthProvider } from "@/context/AuthContext"; // Import indispensable

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "BOLOU-HK - Gestion Interne",
  description: "Plateforme moderne de gestion d'entreprise",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr">
      <body className={`${inter.className} bg-slate-50 text-slate-900`}>
        {/* On enveloppe TOUTE l'application avec le fournisseur d'authentification */}
        <AuthProvider>
          <div className="flex">
            {/* 1. Sidebar - Fixe sur la gauche */}
            <Sidebar />

            {/* 2. Zone de contenu principale (Header + Page) */}
            <div className="flex-1 ml-64 flex flex-col min-h-screen">
              <Header />
              <main className="p-8 md:p-12 flex-1">
                {children}
              </main>
            </div>
          </div>
        </AuthProvider>
      </body>
    </html>
  );
}