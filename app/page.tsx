// app/page.tsx
'use client';

import { useState, useEffect } from "react";
import { Target, Users, ThumbsUp, Wallet, ArrowRight, UserPlus, X, Landmark } from "lucide-react";
import Link from "next/link";
import MiniCalendar from "../components/dashboard/MiniCalendar";
import AddEmployeeForm from "../components/AddEmployeeForm";
import EmployeeList from "../components/EmployeeList";

// Firebase & Auth imports
import { db } from "@/lib/firebase";
import { collection, onSnapshot, query } from "firebase/firestore";
import { useAuth } from "@/context/AuthContext"; 

export default function DashboardPage() {
  const { user, role } = useAuth(); // Récupération des infos de l'utilisateur connecté
  const [isAddEmployeeOpen, setIsAddEmployeeOpen] = useState(false);
  
  // États pour les données dynamiques
  const [employees, setEmployees] = useState<any[]>([]);
  const [allPresences, setAllPresences] = useState<any[]>([]);
  const [stats, setStats] = useState({
    totalEmployees: 0,
    balance: 0,
    presentToday: 0
  });

  useEffect(() => {
    // 1. Écoute de l'effectif
    const unsubEmployees = onSnapshot(collection(db, "employees"), (snapshot) => {
      const empList = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setEmployees(empList);
      setStats(prev => ({ ...prev, totalEmployees: snapshot.size }));
    });

    // 2. Écoute des transactions (Solde global)
    const unsubTransactions = onSnapshot(collection(db, "transactions"), (snapshot) => {
      let total = 0;
      snapshot.forEach((doc) => {
        const data = doc.data();
        if (data.type === 'entrée') total += Number(data.montant);
        if (data.type === 'sortie') total -= Number(data.montant);
      });
      setStats(prev => ({ ...prev, balance: total }));
    });

    // 3. Écoute de TOUTES les présences
    const unsubPresences = onSnapshot(collection(db, "presences"), (snapshot) => {
      const data = snapshot.docs.map(doc => doc.data());
      setAllPresences(data);

      const todayId = new Date().toISOString().split('T')[0];
      const todayCount = data.filter(p => p.date === todayId && p.isPresent === true).length;
      setStats(prev => ({ ...prev, presentToday: todayCount }));
    });

    return () => { unsubEmployees(); unsubTransactions(); unsubPresences(); };
  }, []);

  // --- LOGIQUE DYNAMIQUE ---

  // 1. Calcul du TOP PERFORMANCE
  const topPerformers = employees.map(emp => {
    const totalDaysMarked = allPresences.filter(p => p.employeeId === emp.id).length;
    const daysPresent = allPresences.filter(p => p.employeeId === emp.id && p.isPresent).length;
    const score = totalDaysMarked > 0 ? Math.round((daysPresent / totalDaysMarked) * 100) : 0;
    return { ...emp, score };
  })
  .sort((a, b) => b.score - a.score)
  .slice(0, 3);

  // 2. Calcul du taux de présence global
  const attendanceRate = stats.totalEmployees > 0 
    ? Math.round((stats.presentToday / stats.totalEmployees) * 100) 
    : 0;

  return (
    <div className="relative space-y-10">
      
      {/* 1. Grille de Statistiques Clés */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        <StatCard name="Effectif Total" value={stats.totalEmployees.toString()} icon={Target} bgColor="bg-red-50" iconColor="text-red-600" borderColor="border-l-red-400" />
        <StatCard name="Services Actifs" value="07" icon={Landmark} bgColor="bg-blue-50" iconColor="text-blue-600" borderColor="border-l-blue-400" />
        <StatCard name="Taux de Présence" value={`${attendanceRate}%`} icon={ThumbsUp} bgColor="bg-orange-50" iconColor="text-orange-600" borderColor="border-l-orange-400" />
        <StatCard name="Solde Global" value={`${stats.balance.toLocaleString()} FCFA`} icon={Wallet} bgColor="bg-green-50" iconColor="text-green-600" borderColor="border-l-green-400" />
      </div>

      {/* 2. Zone Principale */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        
        <div className="xl:col-span-2 space-y-8">
          {/* Calendrier Dynamique */}
          <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-bold text-slate-800">Calendrier & Présences</h3>
              <Link href="/presences" className="text-xs text-[#54388e] font-bold hover:underline">Gérer les pointages</Link>
            </div>
            <MiniCalendar presences={allPresences} />
          </div>

          {/* ACTIONS RAPIDES */}
          <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
            <h3 className="text-lg font-bold text-slate-800 mb-6">Actions Rapides</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <button 
                  onClick={() => setIsAddEmployeeOpen(true)}
                  className="flex items-center gap-4 p-5 border border-slate-100 rounded-2xl hover:bg-slate-50 transition-all group text-left"
                >
                    <div className="p-3 bg-slate-100 rounded-xl group-hover:bg-[#54388e] group-hover:text-white transition-colors">
                      <UserPlus size={20} />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-700">Ajouter un Employé</p>
                      <p className="text-[10px] text-slate-400 uppercase font-bold">Nouveau Membre</p>
                    </div>
                </button>

                <Link href="/presences" className="flex items-center gap-4 p-5 border border-slate-100 rounded-2xl hover:bg-slate-50 transition-all group text-left">
                    <div className="p-3 bg-slate-100 rounded-xl group-hover:bg-[#54388e] group-hover:text-white transition-colors">
                      <Target size={20} />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-700">Pointage Quotidien</p>
                      <p className="text-[10px] text-slate-400 uppercase font-bold">Vérifier Assiduité</p>
                    </div>
                </Link>
            </div>
          </div>

          {/* Liste dynamique */}
          <div className="space-y-4">
             <div className="flex justify-between items-center px-2">
                <h3 className="text-lg font-bold text-slate-800">Personnel Récemment Ajouté</h3>
                <Link href="/employes" className="text-xs font-bold text-slate-400 hover:text-[#54388e]">Voir tout</Link>
             </div>
             <EmployeeList />
          </div>
        </div>

        {/* Colonne de Droite */}
        <div className="space-y-8">
            {/* PANNEAU DE CONTRÔLE DYNAMIQUE */}
            <div className="bg-[#54388e] p-8 rounded-3xl text-white shadow-xl relative overflow-hidden group">
                <h3 className="text-lg font-bold mb-1 relative z-10 truncate">
                  {user?.displayName || user?.email?.split('@')[0] || "Directeur"}
                </h3>
                <p className="text-[10px] text-white/50 font-black uppercase mb-4 tracking-widest relative z-10">
                  {role || "Administrateur"}
                </p>
                
                <p className="text-white/70 text-sm leading-relaxed mb-6 relative z-10">
                  Espace d'administration de <strong>BOLOU-HK SARL</strong>. Suivi en temps réel.
                </p>
                <div className="text-[10px] bg-white/10 p-3 rounded-xl inline-flex items-center gap-2 border border-white/10 font-bold uppercase">
                  <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
                  Serveur Live
                </div>
            </div>

            {/* TOP PERFORMANCE DYNAMIQUE */}
            <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
                <h3 className="text-lg font-bold text-slate-800 mb-6">Top Performance</h3>
                <div className="space-y-6">
                    {topPerformers.length > 0 ? topPerformers.map((emp) => (
                      <EmployeeRank 
                        key={emp.id} 
                        name={emp.nom || emp.name || "Agent"} 
                        score={`${emp.score}%`} 
                        job={emp.poste || "Personnel"} 
                      />
                    )) : (
                      <p className="text-xs text-slate-400 text-center py-4">Aucune donnée de performance</p>
                    )}
                </div>
            </div>
        </div>
      </div>

      {/* MODALE D'AJOUT */}
      {isAddEmployeeOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-md" onClick={() => setIsAddEmployeeOpen(false)}></div>
          <div className="relative w-full max-w-md bg-white rounded-[2rem] shadow-2xl p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-slate-800">Nouvel Employé</h3>
              <button onClick={() => setIsAddEmployeeOpen(false)} className="p-2 hover:bg-slate-100 rounded-full text-slate-400"><X size={20} /></button>
            </div>
            <AddEmployeeForm onSuccess={() => setIsAddEmployeeOpen(false)} />
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ name, value, icon: Icon, bgColor, iconColor, borderColor }: any) {
  return (
    <div className={`bg-white p-7 rounded-2xl border-l-4 ${borderColor} shadow-sm border border-slate-100 flex items-center justify-between gap-6 hover:translate-y-[-4px] transition-all`}>
      <div className="space-y-1">
        <p className="text-slate-500 text-[10px] font-bold uppercase">{name}</p>
        <h3 className="text-2xl font-bold text-slate-900">{value}</h3>
      </div>
      <div className={`p-4 rounded-2xl ${bgColor}`}>
        <Icon size={24} className={iconColor} />
      </div>
    </div>
  );
}

function EmployeeRank({ name, score, job }: any) {
  return (
    <div className="flex items-center gap-4">
      <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-xs font-bold text-[#54388e] border border-slate-100 uppercase">
        {name.substring(0, 2)}
      </div>
      <div className="flex-1">
        <p className="font-bold text-sm text-slate-800 truncate">{name}</p>
        <p className="text-[10px] text-slate-400 font-bold uppercase truncate">{job}</p>
      </div>
      <p className="text-xs text-green-600 font-black">{score}</p>
    </div>
  );
}
// Update forcé le 27/04