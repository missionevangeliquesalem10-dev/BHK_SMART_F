// components/AddPartnerForm.tsx
'use client';

import { useState } from "react";
import { db } from "@/lib/firebase";
import { collection, addDoc } from "firebase/firestore";
import { Loader2, Send } from "lucide-react";

// On renomme la prop en "onSuccessAction" pour satisfaire les règles de Next.js
export default function AddPartnerForm({ onSuccessAction }: { onSuccessAction: () => void }) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    nom: "",
    type: "Client",
    secteur: "",
    contact: "",
    statut: "Actif"
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      // Envoi des données vers la collection "partners" de BOLOU-HK
      await addDoc(collection(db, "partners"), {
        ...formData,
        createdAt: new Date()
      });
      
      // On déclenche l'action de succès (fermeture de la modale)
      onSuccessAction();
      
    } catch (error) {
      console.error("Erreur lors de l'ajout du partenaire:", error);
      alert("Une erreur est survenue lors de l'enregistrement.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* NOM DE L'ENTREPRISE */}
      <div>
        <label className="text-[10px] font-black uppercase text-slate-400 ml-2">Nom de l'entreprise</label>
        <input 
          required
          type="text"
          className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm focus:outline-none focus:border-[#54388e] transition-all"
          placeholder="Ex: Farhat Travel"
          value={formData.nom}
          onChange={(e) => setFormData({...formData, nom: e.target.value})}
        />
      </div>

      {/* TYPE ET SECTEUR */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-[10px] font-black uppercase text-slate-400 ml-2">Type</label>
          <select 
            className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm focus:outline-none cursor-pointer"
            value={formData.type}
            onChange={(e) => setFormData({...formData, type: e.target.value})}
          >
            <option value="Client">Client</option>
            <option value="Fournisseur">Fournisseur</option>
            <option value="Partenaire">Partenaire</option>
          </select>
        </div>
        <div>
          <label className="text-[10px] font-black uppercase text-slate-400 ml-2">Secteur</label>
          <input 
            type="text"
            className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm focus:outline-none focus:border-[#54388e] transition-all"
            placeholder="Ex: Logistique"
            value={formData.secteur}
            onChange={(e) => setFormData({...formData, secteur: e.target.value})}
          />
        </div>
      </div>

      {/* CONTACT (Téléphone ou Email) */}
      <div>
        <label className="text-[10px] font-black uppercase text-slate-400 ml-2">Contact (Tél ou Email)</label>
        <input 
          required
          type="text"
          className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm focus:outline-none focus:border-[#54388e] transition-all"
          placeholder="Ex: +225 07 00 00 00 00"
          value={formData.contact}
          onChange={(e) => setFormData({...formData, contact: e.target.value})}
        />
      </div>

      {/* BOUTON DE SOUMISSION */}
      <button 
        disabled={loading}
        type="submit"
        className="w-full bg-[#54388e] text-white p-5 rounded-2xl font-bold text-sm flex items-center justify-center gap-3 hover:bg-[#432c72] disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-purple-100"
      >
        {loading ? (
          <Loader2 className="animate-spin" size={20} />
        ) : (
          <>
            <Send size={18} /> 
            <span>Enregistrer le partenaire</span>
          </>
        )}
      </button>
    </form>
  );
}