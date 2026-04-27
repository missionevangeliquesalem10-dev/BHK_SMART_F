// components/Header.tsx
import { Search, Bell, Mail, ChevronDown } from "lucide-react";

export default function Header() {
  return (
    <header className="sticky top-0 bg-slate-50/90 backdrop-blur-sm border-b border-slate-100 p-6 md:p-8 flex items-center justify-between z-10">
      <div className="flex-1">
        <h2 className="text-xl font-bold text-slate-800">Bienvenue sur votre Espace</h2>
        <p className="text-slate-500 text-sm">BOLOU-HK SARL - Panneau d'Administration</p>
      </div>

      <div className="flex items-center gap-6">
        {/* Recherche */}
        <div className="relative w-64">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
            type="search" 
            placeholder="Rechercher un employé ou un service..." 
            className="w-full bg-white border border-slate-200 rounded-full pl-12 pr-4 py-2.5 text-sm focus:ring-2 focus:ring-[#54388e]/20"
          />
        </div>

        {/* Notifications */}
        <div className="flex items-center gap-4 text-slate-500">
          <button className="relative p-2 rounded-full hover:bg-slate-100">
            <Bell size={20} />
            <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-[#f59e0b] rounded-full border-2 border-white"></span>
          </button>
          <button className="p-2 rounded-full hover:bg-slate-100">
            <Mail size={20} />
          </button>
        </div>

        {/* Profil Utilisateur */}
        <div className="flex items-center gap-3 pl-4 border-l border-slate-200">
          <img src="/avatar_admin.jpg" alt="Admin" className="w-10 h-10 rounded-full border-2 border-white ring-2 ring-slate-100" />
          <div>
            <p className="font-semibold text-sm text-slate-900">Directeur Général</p>
            <p className="text-xs text-slate-500">Directeur</p>
          </div>
          <ChevronDown size={16} className="text-slate-400 ml-1" />
        </div>
      </div>
    </header>
  );
}