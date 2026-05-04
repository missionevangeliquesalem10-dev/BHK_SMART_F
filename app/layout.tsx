import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Sidebar from "../components/Sidebar";
import Header from "../components/Header";
import { AuthProvider } from "@/context/AuthContext";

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
    <html lang="fr" className="scroll-smooth">
      <body className={`${inter.className} bg-slate-50 text-slate-900 antialiased`}>
        {/* AuthProvider entoure tout pour sécuriser les routes et l'accès aux données */}
        <AuthProvider>
          <div className="flex min-h-screen overflow-hidden">
            
            {/* 1. Sidebar - Fixe sur la gauche (Largeur 64 soit 256px) */}
            <aside className="fixed inset-y-0 left-0 w-64 z-50">
              <Sidebar />
            </aside>

            {/* 2. Zone de contenu principale */}
            {/* Le ml-64 compense la largeur de la Sidebar fixe */}
            <div className="flex-1 ml-64 flex flex-col min-h-screen relative">
              
              {/* Header fixe ou scrollable selon tes préférences */}
              <Header />

              {/* Contenu de la page avec padding pour l'esthétique */}
              <main className="p-6 md:p-8 lg:p-12 flex-1">
                <div className="max-w-7xl mx-auto">
                   {children}
                </div>
              </main>

              {/* Optionnel : Footer ou barre de statut */}
              <footer className="p-4 text-center text-xs text-slate-400 border-t border-slate-100 bg-white">
                © {new Date().getFullYear()} BOLOU-HK SMART SERVICES — Système de Gestion Interne
              </footer>
            </div>
          </div>
        </AuthProvider>
      </body>
    </html>
  );
}