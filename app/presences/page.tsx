'use client';

import { useState, useEffect } from "react";
import { db } from "@/lib/firebase";
import { collection, onSnapshot, query, doc, setDoc, updateDoc, writeBatch, getDocs, where } from "firebase/firestore";
import { Check, X, Search, Clock, LogIn, LogOut, Trash2, CalendarDays, BarChart3 } from "lucide-react";
import { format, startOfMonth, endOfMonth, isBefore, parseISO } from "date-fns";
import { fr } from "date-fns/locale";

export default function PresencesPage() {
  const [employees, setEmployees] = useState<any[]>([]);
  const [presences, setPresences] = useState<any>({});
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedMonth, setSelectedMonth] = useState(new Date());

  const todayId = format(new Date(), 'yyyy-MM-dd');

  useEffect(() => {
    const unsubEmployees = onSnapshot(query(collection(db, "employees")), (snapshot) => {
      setEmployees(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    const start = format(startOfMonth(selectedMonth), 'yyyy-MM-dd');
    const end = format(endOfMonth(selectedMonth), 'yyyy-MM-dd');

    const unsubPresences = onSnapshot(collection(db, "presences"), (snapshot) => {
      const allPresences: any = {};
      snapshot.docs.forEach(doc => {
        const pDate = doc.data().date;
        if (pDate >= start && pDate <= end) {
          allPresences[doc.id] = doc.data();
        }
      });
      setPresences(allPresences);
    });

    return () => { unsubEmployees(); unsubPresences(); };
  }, [selectedMonth]);

  // Fonction pour calculer le total de présences d'un employé pour le mois
  const getMonthlyStats = (empId: string) => {
    const monthData = Object.values(presences).filter((p: any) => 
      p.employeeId === empId && p.isPresent === true
    );
    return monthData.length;
  };

  const handleTimeUpdate = async (empId: string, field: string, value: any) => {
    const presenceId = `${todayId}_${empId}`;
    const presenceRef = doc(db, "presences", presenceId);
    const currentData = presences[presenceId] || {};

    try {
      await setDoc(presenceRef, {
        ...currentData,
        employeeId: empId,
        date: todayId,
        [field]: value,
        isPresent: field === 'isPresent' ? value : (currentData.isPresent ?? true),
        updatedAt: new Date().toISOString()
      }, { merge: true });

      if (field === 'isPresent') {
        await updateDoc(doc(db, "employees", empId), { statut: value ? "Présent" : "Absent" });
      }
    } catch (error) {
      console.error("Erreur:", error);
    }
  };

  const purgeOldData = async () => {
    if (!confirm("Supprimer les données de plus de 3 mois ?")) return;
    const threeMonthsAgo = new Date();
    threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);
    const limitDate = format(threeMonthsAgo, 'yyyy-MM-dd');
    const q = query(collection(db, "presences"), where("date", "<", limitDate));
    const snapshot = await getDocs(q);
    const batch = writeBatch(db);
    snapshot.docs.forEach((doc) => batch.delete(doc.ref));
    await batch.commit();
    alert("Nettoyage effectué.");
  };

  const filteredEmployees = employees.filter(emp =>
    emp.nom.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8">
      {/* En-tête Dynamique */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-[#54388e] p-8 rounded-[2.5rem] text-white shadow-xl">
        <div>
          <div className="flex items-center gap-2 mb-2 text-white/60 font-bold uppercase tracking-widest text-[10px]">
            <BarChart3 size={14} /> Statistiques mensuelles
          </div>
          <h1 className="text-3xl font-black capitalize">
            {format(selectedMonth, 'MMMM yyyy', { locale: fr })}
          </h1>
        </div>
        
        <div className="flex gap-3">
          <input 
            type="month" 
            className="bg-white/10 border border-white/20 rounded-xl px-4 py-2 text-sm font-bold outline-none focus:bg-white/20 transition-all cursor-pointer"
            value={format(selectedMonth, 'yyyy-MM')}
            onChange={(e) => setSelectedMonth(new Date(e.target.value))}
          />
          <button 
            onClick={purgeOldData}
            className="p-3 bg-red-500/20 hover:bg-red-500 text-red-200 hover:text-white rounded-xl transition-all border border-red-500/30"
          >
            <Trash2 size={18} />
          </button>
        </div>
      </div>

      {/* Barre de recherche */}
      <div className="flex items-center gap-4 bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
        <Search className="text-slate-400" size={20} />
        <input 
            type="text" 
            placeholder="Rechercher un employé..." 
            className="bg-transparent outline-none text-sm w-full font-medium"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {/* Tableau de pointage */}
      <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                <th className="p-6 text-[10px] font-black uppercase text-slate-400">Employé</th>
                <th className="p-6 text-[10px] font-black uppercase text-slate-400 text-center">Score / Mois</th>
                <th className="p-6 text-[10px] font-black uppercase text-slate-400 text-center">Pointage Jour</th>
                <th className="p-6 text-[10px] font-black uppercase text-slate-400">Horaires</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredEmployees.map((emp) => {
                const pId = `${todayId}_${emp.id}`;
                const p = presences[pId] || {};
                const totalPresences = getMonthlyStats(emp.id);

                return (
                  <tr key={emp.id} className="hover:bg-slate-50/50 transition-colors group">
                    <td className="p-6">
                      <p className="font-bold text-slate-800 text-sm">{emp.nom}</p>
                      <p className="text-[10px] text-slate-400 font-bold uppercase">{emp.service}</p>
                    </td>
                    
                    {/* Colonne Score Mensuel */}
                    <td className="p-6 text-center">
                      <div className="inline-flex flex-col items-center bg-slate-50 px-4 py-2 rounded-2xl border border-slate-100">
                        <span className="text-lg font-black text-[#54388e]">{totalPresences}</span>
                        <span className="text-[9px] text-slate-400 font-bold uppercase">jours</span>
                      </div>
                    </td>

                    <td className="p-6">
                      <div className="flex justify-center gap-2">
                        <button 
                          onClick={() => handleTimeUpdate(emp.id, 'isPresent', true)}
                          className={`p-2 rounded-xl transition-all ${p.isPresent === true ? 'bg-green-600 text-white shadow-md scale-110' : 'bg-slate-100 text-slate-400'}`}
                        >
                          <Check size={18} />
                        </button>
                        <button 
                          onClick={() => handleTimeUpdate(emp.id, 'isPresent', false)}
                          className={`p-2 rounded-xl transition-all ${p.isPresent === false ? 'bg-red-600 text-white shadow-md scale-110' : 'bg-slate-100 text-slate-400'}`}
                        >
                          <X size={18} />
                        </button>
                      </div>
                    </td>
                    
                    <td className="p-6">
                      <div className="flex flex-col gap-2">
                        <div className="flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-100">
                          <LogIn size={12} className="text-blue-500" />
                          <input 
                            type="time" 
                            className="bg-transparent outline-none text-[11px] font-bold text-slate-700"
                            value={p.heureArrivee || ""}
                            onChange={(e) => handleTimeUpdate(emp.id, 'heureArrivee', e.target.value)}
                          />
                        </div>
                        <div className="flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-100">
                          <LogOut size={12} className="text-orange-500" />
                          <input 
                            type="time" 
                            className="bg-transparent outline-none text-[11px] font-bold text-slate-700"
                            value={p.heureDepart || ""}
                            onChange={(e) => handleTimeUpdate(emp.id, 'heureDepart', e.target.value)}
                          />
                        </div>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}