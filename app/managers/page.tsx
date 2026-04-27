// app/managers/page.tsx
'use client';

import { useState, useEffect } from "react";
import { ShieldCheck, Mail, Phone, MoreVertical, Plus, X, Loader2, Trash2, Edit2 } from "lucide-react";
import { db } from "@/lib/firebase";
import { collection, onSnapshot, query, where, doc, deleteDoc, updateDoc } from "firebase/firestore";
import AddManagerForm from "@/components/AddManagerForm";

export default function ManagersPage() {
  const [managers, setManagers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingManager, setEditingManager] = useState<any>(null);

  useEffect(() => {
    const q = query(collection(db, "employees"), where("isManager", "==", true));
    const unsub = onSnapshot(q, (snapshot) => {
      setManagers(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const handleDelete = async (id: string) => {
    if (confirm("Voulez-vous vraiment retirer ce manager ? (Il restera dans la liste des employés mais perdra son statut de manager)")) {
      try {
        // Au lieu de supprimer l'employé, on lui retire juste son statut de Manager
        const managerRef = doc(db, "employees", id);
        await updateDoc(managerRef, { isManager: false });
      } catch (error) {
        console.error("Erreur lors de la suppression:", error);
      }
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Équipe d'Encadrement</h1>
          <p className="text-sm text-slate-500 font-medium">Gestion des responsables BOLOU-HK</p>
        </div>
        <button 
          onClick={() => { setEditingManager(null); setIsModalOpen(true); }}
          className="bg-[#54388e] text-white px-6 py-3 rounded-2xl font-bold text-sm flex items-center gap-2 shadow-lg"
        >
          <Plus size={18} /> Nommer un Manager
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><Loader2 className="animate-spin text-slate-300" /></div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {managers.map((manager) => (
            <div key={manager.id} className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm relative group transition-all hover:shadow-md">
              
              {/* Menu d'actions au survol */}
              <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <button 
                  onClick={() => { setEditingManager(manager); setIsModalOpen(true); }}
                  className="p-2 bg-blue-50 text-blue-600 rounded-xl hover:bg-blue-100"
                >
                  <Edit2 size={16} />
                </button>
                <button 
                  onClick={() => handleDelete(manager.id)}
                  className="p-2 bg-red-50 text-red-600 rounded-xl hover:bg-red-100"
                >
                  <Trash2 size={16} />
                </button>
              </div>
              
              <div className="flex items-center gap-4 mb-6">
                <div className="w-16 h-16 rounded-2xl bg-[#54388e] text-white flex items-center justify-center font-bold text-xl uppercase shadow-inner">
                  {manager.nom.substring(0, 2)}
                </div>
                <div>
                  <h3 className="font-bold text-slate-800 text-lg leading-tight">{manager.nom}</h3>
                  <div className="flex items-center gap-1 text-[10px] text-green-600 font-black uppercase tracking-tighter mt-1">
                    <ShieldCheck size={12} /> {manager.service || "Responsable"}
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl text-slate-600 text-xs font-medium">
                  <Mail size={14} className="text-slate-400" /> {manager.email}
                </div>
                <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl text-slate-600 text-xs font-medium">
                  <Phone size={14} className="text-slate-400" /> {manager.telephone}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* MODALE UNIQUE POUR AJOUT ET EDITION */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setIsModalOpen(false)}></div>
          <div className="relative w-full max-w-md bg-white rounded-[2.5rem] shadow-2xl p-8">
            <div className="flex justify-between items-center mb-8">
              <h3 className="font-bold text-xl text-slate-800">
                {editingManager ? "Modifier le Manager" : "Nommer un Manager"}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-slate-100 rounded-full text-slate-400">
                <X size={20} />
              </button>
            </div>
            
            {/* On passe editingManager au formulaire pour qu'il sache s'il doit créer ou modifier */}
            <AddManagerForm 
              onSuccessAction={() => setIsModalOpen(false)} 
              initialData={editingManager} 
            />
          </div>
        </div>
      )}
    </div>
  );
}