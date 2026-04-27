// app/employes/page.tsx
'use client';

import { useState, useEffect } from "react";
import { db } from "@/lib/firebase";
import { collection, onSnapshot, query, orderBy, doc, deleteDoc, updateDoc } from "firebase/firestore";
import { Users, Search, Filter, MoreVertical, Phone, Briefcase, UserPlus, Trash2, X, CheckCircle } from "lucide-react";
import AddEmployeeForm from "@/components/AddEmployeeForm";

export default function EmployeesPage() {
  const [employees, setEmployees] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterService, setFilterService] = useState("Tous");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  useEffect(() => {
  // On simplifie la requête pour vérifier si les données arrivent
  const q = query(collection(db, "employees")); 
  
  const unsub = onSnapshot(q, (snapshot) => {
    if (snapshot.empty) {
      console.log("Aucun employé trouvé dans Firebase");
    }
    const empData = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
    setEmployees(empData);
  }, (error) => {
    console.error("Erreur Firebase :", error);
  });

  return () => unsub();
}, []);

  // Action: Supprimer un employé
  const handleDelete = async (id: string, name: string) => {
    if (confirm(`Voulez-vous vraiment supprimer ${name} de la base de données ?`)) {
      try {
        await deleteDoc(doc(db, "employees", id));
      } catch (error) {
        console.error("Erreur de suppression:", error);
      }
    }
  };

  // Action: Changer le statut (Présent/Absent)
  const toggleStatus = async (id: string, currentStatus: string) => {
    const nextStatus = currentStatus === "Présent" ? "Absent" : "Présent";
    try {
      await updateDoc(doc(db, "employees", id), { statut: nextStatus });
    } catch (error) {
      console.error("Erreur de mise à jour:", error);
    }
  };

  const filteredEmployees = employees.filter(emp => {
    const matchesSearch = emp.nom.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesService = filterService === "Tous" || emp.service === filterService;
    return matchesSearch && matchesService;
  });

  return (
    <div className="space-y-8">
      {/* En-tête avec Bouton Ajouter */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Annuaire du Personnel</h1>
          <p className="text-slate-500 text-sm font-medium">Gérez vos équipes à travers tous les services.</p>
        </div>
        
        <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 bg-white px-4 py-2.5 rounded-2xl shadow-sm border border-slate-100 flex-1">
                <Search size={18} className="text-slate-400" />
                <input 
                    type="text" 
                    placeholder="Rechercher..." 
                    className="outline-none text-sm w-full"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>

            <button 
                onClick={() => setIsAddModalOpen(true)}
                className="bg-[#54388e] text-white px-5 py-3 rounded-2xl text-sm font-bold flex items-center gap-2 hover:bg-[#432c72] transition-all shadow-lg shadow-[#54388e]/20"
            >
                <UserPlus size={18} />
                Ajouter un Employé
            </button>
        </div>
      </div>

      {/* Barre de Filtres de Service */}
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
        {["Tous", "Agence de voyages", "Assurance", "Import-export", "Service traiteur", "Services digital", "Formation", "Bolou-hk"].map((service) => (
            <button
                key={service}
                onClick={() => setFilterService(service)}
                className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all border ${
                    filterService === service 
                    ? "bg-[#54388e] text-white border-[#54388e]" 
                    : "bg-white text-slate-500 border-slate-100 hover:border-slate-300"
                }`}
            >
                {service}
            </button>
        ))}
      </div>

      {/* Liste des cartes */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredEmployees.map((emp) => (
          <div key={emp.id} className="bg-white p-6 rounded-[2.5rem] shadow-sm border border-slate-100 group relative">
            <div className="flex justify-between items-start mb-6">
                <div className="w-16 h-16 rounded-[1.5rem] bg-slate-50 flex items-center justify-center text-[#54388e] font-black text-xl border border-slate-100 group-hover:bg-[#54388e] group-hover:text-white transition-all duration-300">
                    {emp.nom.split(' ').map((n: string) => n[0]).join('')}
                </div>
                <div className="flex gap-1">
                    <button 
                        onClick={() => toggleStatus(emp.id, emp.statut)}
                        className={`p-2 rounded-xl transition-colors ${emp.statut === 'Présent' ? 'bg-green-50 text-green-600 hover:bg-green-100' : 'bg-red-50 text-red-600 hover:bg-red-100'}`}
                        title="Changer le statut"
                    >
                        <CheckCircle size={18} />
                    </button>
                    <button 
                        onClick={() => handleDelete(emp.id, emp.nom)}
                        className="p-2 bg-slate-50 text-slate-400 rounded-xl hover:bg-red-50 hover:text-red-500 transition-colors"
                        title="Supprimer"
                    >
                        <Trash2 size={18} />
                    </button>
                </div>
            </div>

            <div className="mb-6">
                <h3 className="font-bold text-slate-800 text-lg leading-tight mb-1">{emp.nom}</h3>
                <p className="text-xs font-bold text-[#54388e] uppercase tracking-wider">{emp.poste}</p>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-6">
                <div className="p-3 bg-slate-50 rounded-2xl">
                    <p className="text-[9px] font-black text-slate-400 uppercase mb-1">Service</p>
                    <p className="text-[11px] font-bold text-slate-700 truncate">{emp.service}</p>
                </div>
                <div className="p-3 bg-slate-50 rounded-2xl">
                    <p className="text-[9px] font-black text-slate-400 uppercase mb-1">Contact</p>
                    <p className="text-[11px] font-bold text-slate-700">{emp.telephone}</p>
                </div>
            </div>

            <div className={`text-center py-2 rounded-xl text-[10px] font-black uppercase tracking-widest ${
                emp.statut === 'Présent' ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'
            }`}>
                {emp.statut}
            </div>
          </div>
        ))}
      </div>

      {/* Modale d'ajout */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-md" onClick={() => setIsAddModalOpen(false)}></div>
          <div className="relative w-full max-w-md bg-white rounded-[2.5rem] shadow-2xl p-6 animate-in zoom-in duration-200">
            <div className="flex justify-between items-center mb-6 px-2">
                <h2 className="text-xl font-bold text-slate-800">Nouvel Employé</h2>
                <button onClick={() => setIsAddModalOpen(false)} className="p-2 hover:bg-slate-100 rounded-full text-slate-400">
                    <X size={20} />
                </button>
            </div>
            <AddEmployeeForm onSuccess={() => setIsAddModalOpen(false)} />
          </div>
        </div>
      )}
    </div>
  );
}