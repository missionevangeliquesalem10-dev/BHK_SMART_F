// app/presences/page.tsx
'use client';

import { useState, useEffect } from "react";
import { db } from "@/lib/firebase";
import { collection, onSnapshot, query, doc, setDoc, updateDoc } from "firebase/firestore";
import { Check, X, Calendar as CalendarIcon, Search, Clock, LogIn, LogOut } from "lucide-react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";

export default function PresencesPage() {
  const [employees, setEmployees] = useState<any[]>([]);
  const [presences, setPresences] = useState<any>({});
  const [searchTerm, setSearchTerm] = useState("");
  const [today] = useState(new Date());

  const dateId = format(today, 'yyyy-MM-dd');

  useEffect(() => {
    // 1. Charger les employés
    const unsubEmployees = onSnapshot(query(collection(db, "employees")), (snapshot) => {
      setEmployees(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    // 2. Charger les présences déjà enregistrées aujourd'hui
    const unsubPresences = onSnapshot(collection(db, "presences"), (snapshot) => {
      const dailyPresences: any = {};
      snapshot.docs.forEach(doc => {
        if (doc.id.startsWith(dateId)) {
          const empId = doc.id.split('_')[1];
          dailyPresences[empId] = doc.data();
        }
      });
      setPresences(dailyPresences);
    });

    return () => { unsubEmployees(); unsubPresences(); };
  }, [dateId]);

  // Fonction pour enregistrer l'heure ou le statut
  const handleTimeUpdate = async (empId: string, field: string, value: any) => {
    const presenceRef = doc(db, "presences", `${dateId}_${empId}`);
    const currentData = presences[empId] || {};

    try {
      await setDoc(presenceRef, {
        ...currentData,
        employeeId: empId,
        date: dateId,
        [field]: value,
        isPresent: field === 'isPresent' ? value : (currentData.isPresent ?? true),
        updatedAt: new Date().toISOString()
      }, { merge: true });

      // Mise à jour du statut visuel pour le Dashboard
      if (field === 'isPresent') {
        await updateDoc(doc(db, "employees", empId), { statut: value ? "Présent" : "Absent" });
      }
    } catch (error) {
      console.error("Erreur de pointage:", error);
    }
  };

  const filteredEmployees = employees.filter(emp =>
    emp.nom.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8">
      {/* En-tête */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-[#54388e] p-8 rounded-[2.5rem] text-white shadow-xl">
        <div>
          <div className="flex items-center gap-2 mb-2 text-white/60 font-bold uppercase tracking-widest text-[10px]">
            <Clock size={14} /> Registre des horaires
          </div>
          <h1 className="text-3xl font-black capitalize">{format(today, 'eeee dd MMMM yyyy', { locale: fr })}</h1>
        </div>
      </div>

      {/* Recherche */}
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
                <th className="p-6 text-[10px] font-black uppercase text-slate-400 text-center">Statut</th>
                <th className="p-6 text-[10px] font-black uppercase text-slate-400">Arrivée</th>
                <th className="p-6 text-[10px] font-black uppercase text-slate-400">Départ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredEmployees.map((emp) => {
                const p = presences[emp.id] || {};
                return (
                  <tr key={emp.id} className="hover:bg-slate-50/50 transition-colors group">
                    <td className="p-6">
                      <p className="font-bold text-slate-800 text-sm">{emp.nom}</p>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tighter">{emp.service}</p>
                    </td>
                    <td className="p-6">
                      <div className="flex justify-center gap-2">
                        <button 
                          onClick={() => handleTimeUpdate(emp.id, 'isPresent', true)}
                          className={`p-2 rounded-xl transition-all ${p.isPresent === true ? 'bg-green-600 text-white shadow-lg' : 'bg-slate-100 text-slate-400 hover:bg-green-50'}`}
                        >
                          <Check size={18} />
                        </button>
                        <button 
                          onClick={() => handleTimeUpdate(emp.id, 'isPresent', false)}
                          className={`p-2 rounded-xl transition-all ${p.isPresent === false ? 'bg-red-600 text-white shadow-lg' : 'bg-slate-100 text-slate-400 hover:bg-red-50'}`}
                        >
                          <X size={18} />
                        </button>
                      </div>
                    </td>
                    <td className="p-6">
                      <div className="flex items-center gap-2 bg-slate-50 p-2 rounded-xl border border-slate-100 focus-within:border-[#54388e] transition-colors w-32">
                        <LogIn size={14} className="text-blue-500" />
                        <input 
                          type="time" 
                          className="bg-transparent outline-none text-xs font-bold text-slate-700"
                          value={p.heureArrivee || ""}
                          onChange={(e) => handleTimeUpdate(emp.id, 'heureArrivee', e.target.value)}
                        />
                      </div>
                    </td>
                    <td className="p-6">
                      <div className="flex items-center gap-2 bg-slate-50 p-2 rounded-xl border border-slate-100 focus-within:border-[#54388e] transition-colors w-32">
                        <LogOut size={14} className="text-orange-500" />
                        <input 
                          type="time" 
                          className="bg-transparent outline-none text-xs font-bold text-slate-700"
                          value={p.heureDepart || ""}
                          onChange={(e) => handleTimeUpdate(emp.id, 'heureDepart', e.target.value)}
                        />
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