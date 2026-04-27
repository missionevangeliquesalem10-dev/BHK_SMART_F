// app/partenaires/page.tsx
'use client';

import { useState, useEffect } from "react";
import { Phone, Mail, Plus, X, Search, MoreVertical, Globe } from "lucide-react";
import { db } from "@/lib/firebase";
import { collection, onSnapshot, query, orderBy } from "firebase/firestore";
import AddPartnerForm from "@/components/AddPartnerForm";

export default function PartenairesPage() {
  const [partners, setPartners] = useState<any[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Récupération en temps réel triée par date de création
    const q = query(collection(db, "partners"), orderBy("createdAt", "desc"));
    
    const unsub = onSnapshot(q, (snapshot) => {
      setPartners(snapshot.docs.map(doc => ({ 
        id: doc.id, 
        ...doc.data() 
      })));
      setLoading(false);
    });
    
    return () => unsub();
  }, []);

  return (
    <div className="space-y-8">
      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Clients & Partenaires</h1>
          <p className="text-sm text-slate-500 font-medium">Gérez votre réseau d'affaires BOLOU-HK</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-[#54388e] text-white px-6 py-3 rounded-2xl font-bold text-sm flex items-center gap-2 shadow-lg shadow-purple-100 hover:bg-[#432c72] transition-all"
        >
          <Plus size={18} /> Ajouter un contact
        </button>
      </div>

      {/* TABLEAU DES PARTENAIRES */}
      <div className="bg-white rounded-[2.5rem] border border-slate-100 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-50">
                <th className="p-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Partenaire</th>
                <th className="p-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Secteur / Activité</th>
                <th className="p-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Contact Rapide</th>
                <th className="p-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Statut</th>
                <th className="p-6 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {loading ? (
                <tr>
                  <td colSpan={5} className="p-10 text-center text-slate-400 font-medium italic">
                    Chargement des partenaires...
                  </td>
                </tr>
              ) : partners.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-10 text-center text-slate-400 font-medium">
                    Aucun partenaire enregistré pour le moment.
                  </td>
                </tr>
              ) : (
                partners.map((p) => (
                  <tr key={p.id} className="group hover:bg-slate-50/30 transition-colors">
                    <td className="p-6">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-slate-100 text-[#54388e] flex items-center justify-center font-bold text-xs uppercase">
                          {p.nom.substring(0, 2)}
                        </div>
                        <div>
                          <div className="font-bold text-slate-700">{p.nom}</div>
                          <div className="text-[10px] text-indigo-500 font-black uppercase tracking-tighter">{p.type}</div>
                        </div>
                      </div>
                    </td>
                    <td className="p-6">
                      <div className="text-sm text-slate-600 font-semibold">{p.secteur || "Non défini"}</div>
                    </td>
                    <td className="p-6">
                      <div className="flex gap-2">
                        <a href={`tel:${p.contact}`} className="p-2.5 bg-slate-50 rounded-xl text-slate-400 hover:text-green-600 hover:bg-green-50 transition-all">
                          <Phone size={14} />
                        </a>
                        <button className="p-2.5 bg-slate-50 rounded-xl text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-all">
                          <Mail size={14} />
                        </button>
                      </div>
                    </td>
                    <td className="p-6">
                      <span className="px-3 py-1 bg-green-50 text-green-600 rounded-full text-[10px] font-black uppercase tracking-tighter border border-green-100">
                        {p.statut || "Actif"}
                      </span>
                    </td>
                    <td className="p-6 text-right">
                      <button className="p-2 text-slate-300 hover:text-slate-600 transition-colors">
                        <MoreVertical size={18} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODALE D'AJOUT (Correction prop onSuccessAction) */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div 
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity" 
            onClick={() => setIsModalOpen(false)}
          ></div>
          <div className="relative w-full max-w-md bg-white rounded-[2.5rem] shadow-2xl p-8 transform transition-all animate-in fade-in zoom-in duration-300">
            <div className="flex justify-between items-center mb-8">
              <div>
                <h3 className="font-bold text-xl text-slate-800">Nouveau Contact</h3>
                <p className="text-xs text-slate-400 font-medium uppercase tracking-widest mt-1">BOLOU-HK Cloud</p>
              </div>
              <button 
                onClick={() => setIsModalOpen(false)} 
                className="p-2 hover:bg-slate-100 rounded-full text-slate-400 transition-colors"
              >
                <X size={20} />
              </button>
            </div>
            
            {/* On passe bien la fonction via onSuccessAction */}
            <AddPartnerForm onSuccessAction={() => setIsModalOpen(false)} />
          </div>
        </div>
      )}
    </div>
  );
}