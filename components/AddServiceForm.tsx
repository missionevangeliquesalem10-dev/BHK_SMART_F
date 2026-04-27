// components/AddServiceForm.tsx
'use client';

import { useState } from "react";
import { db } from "@/lib/firebase";
import { collection, addDoc } from "firebase/firestore";
import { Loader2, Send, Landmark } from "lucide-react";

export default function AddServiceForm({ onSuccessAction }: { onSuccessAction: () => void }) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    nom: "",
    responsable: "",
    description: "",
    couleur: "bg-purple-100 text-purple-600" // Couleur par défaut
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await addDoc(collection(db, "services"), {
        ...formData,
        createdAt: new Date()
      });
      onSuccessAction();
    } catch (error) {
      console.error("Erreur:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label className="text-[10px] font-black uppercase text-slate-400 ml-2">Nom du Service</label>
        <input 
          required
          type="text"
          className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm focus:outline-none focus:border-[#54388e]"
          placeholder="Ex: Import - Export"
          onChange={(e) => setFormData({...formData, nom: e.target.value})}
        />
      </div>

      <div>
        <label className="text-[10px] font-black uppercase text-slate-400 ml-2">Responsable / Manager</label>
        <input 
          required
          type="text"
          className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm focus:outline-none focus:border-[#54388e]"
          placeholder="Nom du responsable"
          onChange={(e) => setFormData({...formData, responsable: e.target.value})}
        />
      </div>

      <div>
        <label className="text-[10px] font-black uppercase text-slate-400 ml-2">Description courte</label>
        <textarea 
          className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm focus:outline-none"
          placeholder="Missions du service..."
          rows={3}
          onChange={(e) => setFormData({...formData, description: e.target.value})}
        />
      </div>

      <button 
        disabled={loading}
        className="w-full bg-[#54388e] text-white p-4 rounded-2xl font-bold text-sm flex items-center justify-center gap-2"
      >
        {loading ? <Loader2 className="animate-spin" size={18} /> : <><Landmark size={18} /> Créer le service</>}
      </button>
    </form>
  );
}