// components/AddFormationForm.tsx
'use client';

import { useState } from 'react';
import { db } from '@/lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { Loader2, Send } from 'lucide-react';

// Renommage de la prop pour satisfaire les exigences de Next.js
export default function AddFormationForm({ onSuccessAction }: { onSuccessAction: () => void }) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    category: 'Commercial',
    participants: 0,
    progress: 0,
    status: 'En cours'
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await addDoc(collection(db, "formations"), {
        ...formData,
        participants: Number(formData.participants),
        progress: Number(formData.progress),
        createdAt: serverTimestamp(),
      });
      
      // Appel de l'action de succès
      onSuccessAction();
    } catch (error) {
      console.error("Erreur lors de l'ajout:", error);
      alert("Erreur lors de l'enregistrement");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="text-[10px] font-black uppercase text-slate-400 ml-2 italic">Titre du module</label>
        <input 
          type="text" required placeholder="Ex: Gestion de stock"
          className="w-full p-4 bg-slate-50 rounded-2xl border border-slate-100 outline-none focus:border-[#54388e] text-sm"
          onChange={(e) => setFormData({...formData, title: e.target.value})}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-[10px] font-black uppercase text-slate-400 ml-2">Catégorie</label>
          <select 
            className="w-full p-4 bg-slate-50 rounded-2xl border border-slate-100 outline-none focus:border-[#54388e] text-sm appearance-none cursor-pointer"
            onChange={(e) => setFormData({...formData, category: e.target.value})}
          >
            <option value="Commercial">Commercial</option>
            <option value="Logistique">Logistique</option>
            <option value="Administration">Administration</option>
            <option value="Technique">Technique</option>
          </select>
        </div>
        <div>
          <label className="text-[10px] font-black uppercase text-slate-400 ml-2">Participants</label>
          <input 
            type="number" required placeholder="0"
            className="w-full p-4 bg-slate-50 rounded-2xl border border-slate-100 outline-none focus:border-[#54388e] text-sm"
            onChange={(e) => setFormData({...formData, participants: parseInt(e.target.value)})}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-[10px] font-black uppercase text-slate-400 ml-2 italic">Progrès (%)</label>
          <input 
            type="number" max="100" min="0" required placeholder="0"
            className="w-full p-4 bg-slate-50 rounded-2xl border border-slate-100 outline-none focus:border-[#54388e] text-sm"
            onChange={(e) => setFormData({...formData, progress: parseInt(e.target.value)})}
          />
        </div>
        <div>
          <label className="text-[10px] font-black uppercase text-slate-400 ml-2">État</label>
          <select 
            className="w-full p-4 bg-slate-50 rounded-2xl border border-slate-100 outline-none focus:border-[#54388e] text-sm appearance-none cursor-pointer"
            onChange={(e) => setFormData({...formData, status: e.target.value})}
          >
            <option value="En cours">En cours</option>
            <option value="Terminé">Terminé</option>
          </select>
        </div>
      </div>

      <button 
        disabled={loading}
        className="w-full bg-[#54388e] text-white py-4 rounded-2xl font-bold shadow-lg flex items-center justify-center gap-2 hover:bg-[#432c72] transition-all disabled:opacity-50"
      >
        {loading ? <Loader2 className="animate-spin" /> : <><Send size={18} /> Valider la formation</>}
      </button>
    </form>
  );
}