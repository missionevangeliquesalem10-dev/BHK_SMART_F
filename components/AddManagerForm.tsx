// components/AddManagerForm.tsx
'use client';

import { useState, useEffect } from "react";
import { db } from "@/lib/firebase";
import { collection, addDoc, doc, updateDoc } from "firebase/firestore";
import { Loader2, ShieldCheck, Save } from "lucide-react";

export default function AddManagerForm({ onSuccessAction, initialData }: { onSuccessAction: () => void, initialData?: any }) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    nom: "",
    email: "",
    telephone: "",
    service: "",
    role: "Manager",
    isManager: true
  });

  // Si on est en mode édition, on remplit le formulaire avec les données existantes
  useEffect(() => {
    if (initialData) {
      setFormData({
        nom: initialData.nom || "",
        email: initialData.email || "",
        telephone: initialData.telephone || "",
        service: initialData.service || "",
        role: initialData.role || "Manager",
        isManager: true
      });
    }
  }, [initialData]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (initialData) {
        // MODE ÉDITION
        const managerRef = doc(db, "employees", initialData.id);
        await updateDoc(managerRef, formData);
      } else {
        // MODE CRÉATION
        await addDoc(collection(db, "employees"), {
          ...formData,
          createdAt: new Date()
        });
      }
      onSuccessAction();
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <input 
        required 
        value={formData.nom}
        placeholder="Nom complet" 
        className="w-full p-4 bg-slate-50 rounded-2xl border border-slate-100 outline-none focus:border-[#54388e]"
        onChange={(e) => setFormData({...formData, nom: e.target.value})}
      />
      <input 
        required 
        value={formData.email}
        placeholder="Email professionnel" 
        className="w-full p-4 bg-slate-50 rounded-2xl border border-slate-100 outline-none"
        onChange={(e) => setFormData({...formData, email: e.target.value})}
      />
      <div className="grid grid-cols-2 gap-4">
        <input 
          value={formData.telephone}
          placeholder="Téléphone" 
          className="w-full p-4 bg-slate-50 rounded-2xl border border-slate-100 outline-none"
          onChange={(e) => setFormData({...formData, telephone: e.target.value})}
        />
        <input 
          value={formData.service}
          placeholder="Service (ex: Import)" 
          className="w-full p-4 bg-slate-50 rounded-2xl border border-slate-100 outline-none"
          onChange={(e) => setFormData({...formData, service: e.target.value})}
        />
      </div>
      <button 
        disabled={loading}
        className="w-full bg-[#54388e] text-white p-4 rounded-2xl font-bold flex items-center justify-center gap-2"
      >
        {loading ? <Loader2 className="animate-spin" /> : (
          initialData ? <><Save size={18} /> Enregistrer les modifications</> : <><ShieldCheck size={18} /> Confirmer la nomination</>
        )}
      </button>
    </form>
  );
}