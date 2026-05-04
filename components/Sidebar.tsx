'use client';

import { 
  LayoutDashboard, 
  Users, 
  UserCog, 
  HeartHandshake, 
  BriefcaseBusiness, 
  CalendarCheck, 
  ReceiptText, 
  School, 
  BedSingle, 
  HandCoins, 
  Settings, 
  GraduationCap,
  LogOut,
  ShoppingCart // Importation de l'icône pour la caisse
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import clsx from "clsx";
import { useAuth } from "@/context/AuthContext"; 
import { auth } from "@/lib/firebase";
import { signOut } from "firebase/auth";

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const authContext = useAuth();

  // Sécurité : si le contexte n'est pas prêt, on ne rend rien pour éviter l'erreur de déstructuration
  if (!authContext) return null;

  const { role, user } = authContext;

  const handleLogout = async () => {
    try {
      // 1. Déconnexion de Firebase
      await signOut(auth);
      
      // 2. Forcer la redirection vers login
      window.location.href = '/login'; 
    } catch (error) {
      console.error("Erreur lors de la déconnexion:", error);
      router.push('/login');
    }
  };

  // Liste des menus mise à jour avec la Caisse
  const menuItems = [
    { name: "Dashboard", href: "/", icon: LayoutDashboard, roles: ['admin', 'informaticien', 'caissiere'] },
    { name: "Employés", href: "/employes", icon: Users, roles: ['admin', 'informaticien'] },
    { name: "Managers", href: "/managers", icon: UserCog, roles: ['admin', 'informaticien'] },
    
    // NOUVEAU : La Caisse (POS)
    { name: "Caisse & Facturation", href: "/caisse", icon: ShoppingCart, roles: ['admin', 'caissiere', 'informaticien'] },
    
    { name: "Clients/Partenaires", href: "/partenaires", icon: HeartHandshake, roles: ['admin', 'secretaire', 'informaticien'] },
    { name: "Services", href: "/services", icon: BriefcaseBusiness, roles: ['admin', 'secretaire', 'informaticien'] },
    { name: "Présences", href: "/presences", icon: CalendarCheck, roles: ['admin', 'secretaire', 'informaticien'] },
    { name: "Transactions", href: "/transactions", icon: ReceiptText, roles: ['admin', 'caissiere', 'informaticien'] },
    { name: "Formation", href: "/formation", icon: GraduationCap, roles: ['admin', 'secretaire', 'informaticien'] },
    { name: "Hébergement Staff", href: "/hebergement", icon: BedSingle, roles: ['admin', 'informaticien'] },
    { name: "Compte", href: "/compte", icon: HandCoins, roles: ['admin', 'informaticien'] },
    { name: "Paramètres", href: "/parametres", icon: Settings, roles: ['admin', 'informaticien'] },
  ];

  return (
    <aside className="w-64 fixed top-0 left-0 bottom-0 bg-[#54388e] text-white flex flex-col p-6 rounded-r-3xl z-10">
      <div className="flex items-center gap-3 mb-12">
        <div className="p-3 bg-white/10 rounded-2xl">
          <School size={28} className="text-white" />
        </div>
        <div>
          <span className="text-2xl font-extrabold tracking-tight block leading-tight">BHK Smart</span>
          <span className="text-[9px] bg-white/20 px-2 py-0.5 rounded-full uppercase font-black text-white/90">
            {role || 'Utilisateur'}
          </span>
        </div>
      </div>

      <nav className="space-y-1 flex-1 overflow-y-auto pr-2 custom-scrollbar">
        {menuItems.map((item) => {
          // Si l'utilisateur n'est pas admin et que son rôle n'est pas dans la liste autorisée, on cache l'item
          if (role !== 'admin' && !item.roles.includes(role || '')) return null;

          const isActive = pathname === item.href;
          
          return (
            <Link
              key={item.name}
              href={item.href}
              className={clsx(
                "flex items-center gap-4 px-4 py-3.5 rounded-xl text-sm font-medium transition-all duration-200 hover:bg-white/10",
                {
                  "bg-white/20 shadow-lg font-semibold text-white": isActive,
                  "text-white/70 hover:text-white": !isActive,
                }
              )}
            >
              <item.icon 
                size={20} 
                className={clsx("transition-colors", {
                  "text-white": isActive,
                  "text-white/60": !isActive,
                })} 
              />
              {item.name}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto space-y-4 pt-6 border-t border-white/10">
        <button 
          onClick={handleLogout}
          className="flex items-center gap-4 px-4 py-3 w-full text-left text-sm font-bold text-red-300 hover:bg-red-600 hover:text-white rounded-xl transition-all"
        >
          <LogOut size={20} />
          Déconnexion
        </button>

        <div className="bg-white/10 p-4 rounded-2xl text-center">
          <p className="text-[10px] uppercase tracking-widest text-white/40 font-bold mb-1 italic">BOLOU-HK ERP</p>
          <p className="text-[10px] text-white/60 font-medium truncate">
            {user?.email}
          </p>
        </div>
      </div>
    </aside>
  );
}