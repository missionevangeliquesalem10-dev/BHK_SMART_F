// app/services/page.tsx
'use client';

import { useState, useEffect } from "react";
import { Landmark, Plus, ArrowRight, Loader2, X, Users } from "lucide-react";
import { db } from "@/lib/firebase";
import { collection, onSnapshot, query, orderBy } from "firebase/firestore";
import AddServiceForm from "@/components/AddServiceForm";

export default function ServicesPage() {
  const [services, setServices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    const q = query(collection(db, "services"), orderBy("createdAt", "desc"));
    const unsub = onSnapshot(q, (snapshot) => {
      setServices(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setLoading(false);
    });
    return () => unsub();
  }, []);

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Nos Services</h1>
          <p className="text-sm text-slate-500">Organisation interne de BOLOU-HK SARL</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 bg-[#54388e] text-white px-6 py-3 rounded-2xl font-bold text-sm shadow-lg hover:bg-[#432c72] transition-all"
        >
          <Plus size={18} /> Nouveau Service
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><Loader2 className="animate-spin text-slate-300" /></div>
      ) : services.length === 0 ? (
        <div className="text-center py-20 bg-slate-50 rounded-[3rem] border-2 border-dashed border-slate-200">
           <Landmark className="mx-auto text-slate-300 mb-4" size={48} />
           <p className="text-slate-400 font-medium">Aucun service créé pour le moment.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {services.map((service) => (
            <div key={service.id} className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-md transition-all group relative overflow-hidden">
              <div className="w-14 h-14 rounded-2xl bg-slate-50 text-[#54388e] flex items-center justify-center mb-6 group-hover:bg-[#54388e] group-hover:text-white transition-colors">
                <Landmark size={28} />
              </div>
              
              <h3 className="font-bold text-slate-800 text-xl mb-2">{service.nom}</h3>
              <p className="text-sm text-slate-500 mb-6 line-clamp-2">{service.description || "Aucune description fournie."}</p>
              
              <div className="flex items-center gap-3 mb-8">
                <div className="w-8 h-8 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600">
                   <Users size={14} />
                </div>
                <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                   Manager: <span className="text-slate-700">{service.responsable}</span>
                </div>
              </div>
              
              <button className="w-full flex items-center justify-between p-4 rounded-2xl bg-slate-50 text-slate-600 text-xs font-bold group-hover:bg-slate-100 transition-all border border-transparent group-hover:border-slate-200">
                Gérer les membres <ArrowRight size={16} />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* MODALE D'AJOUT */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setIsModalOpen(false)}></div>
          <div className="relative w-full max-w-md bg-white rounded-[2.5rem] shadow-2xl p-8">
            <div className="flex justify-between items-center mb-8">
              <h3 className="font-bold text-xl text-slate-800">Ajouter un Service</h3>
              <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-slate-100 rounded-full text-slate-400">
                <X size={20} />
              </button>
            </div>
            <AddServiceForm onSuccessAction={() => setIsModalOpen(false)} />
          </div>
        </div>
      )}
    </div>
  );
}