'use client';

import { useState } from 'react';
import { db } from '@/lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { UserPlus, Loader2, Phone } from 'lucide-react';

// Définition de l'interface pour accepter la fonction de fermeture (onSuccess)
interface AddEmployeeFormProps {
  onSuccess?: () => void;
}

export default function AddEmployeeForm({ onSuccess }: AddEmployeeFormProps) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    nom: '',
    poste: '',
    service: 'Bolou-hk', // Valeur par défaut
    telephone: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      // Enregistrement dans la collection "employees" de Firebase
      await addDoc(collection(db, "employees"), {
        ...formData,
        dateArrivee: serverTimestamp(),
        statut: 'Présent'
      });
      
      // Réinitialisation du formulaire local
      setFormData({ 
        nom: '', 
        poste: '', 
        service: 'Bolou-hk', 
        telephone: '' 
      });
      
      // Appel de la fonction de succès pour fermer la modale
      if (onSuccess) {
        onSuccess();
      } else {
        alert("Employé enregistré avec succès dans la base BOLOU-HK !");
      }

    } catch (error) {
      console.error("Erreur lors de l'ajout:", error);
      alert("Une erreur est survenue lors de l'enregistrement.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white p-2">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-[#54388e]/10 rounded-lg">
          <UserPlus className="text-[#54388e]" size={20} />
        </div>
        <h3 className="font-bold text-slate-800">Ajouter un nouveau membre</h3>
      </div>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Nom Complet */}
        <div className="space-y-1">
          <label className="text-xs font-semibold text-slate-500 ml-1">Nom Complet</label>
          <input
            type="text"
            placeholder="Ex: Marius Bolou"
            className="w-full p-3 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-[#54388e]/20 outline-none transition-all"
            value={formData.nom}
            onChange={(e) => setFormData({...formData, nom: e.target.value})}
            required
          />
        </div>

        {/* Poste */}
        <div className="space-y-1">
          <label className="text-xs font-semibold text-slate-500 ml-1">Poste occupé</label>
          <input
            type="text"
            placeholder="Ex: Responsable d'agence"
            className="w-full p-3 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-[#54388e]/20 outline-none transition-all"
            value={formData.poste}
            onChange={(e) => setFormData({...formData, poste: e.target.value})}
            required
          />
        </div>

        {/* Téléphone */}
        <div className="space-y-1">
          <label className="text-xs font-semibold text-slate-500 ml-1">Numéro de téléphone</label>
          <div className="relative">
            <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input
              type="tel"
              placeholder="Ex: +225 0700000000"
              className="w-full p-3 pl-10 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-[#54388e]/20 outline-none transition-all"
              value={formData.telephone}
              onChange={(e) => setFormData({...formData, telephone: e.target.value})}
              required
            />
          </div>
        </div>

        {/* Services (Menu Déroulant mis à jour) */}
        <div className="space-y-1">
          <label className="text-xs font-semibold text-slate-500 ml-1">Affectation Service</label>
          <select 
            className="w-full p-3 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-[#54388e]/20 outline-none bg-white cursor-pointer"
            value={formData.service}
            onChange={(e) => setFormData({...formData, service: e.target.value})}
          >
            <option value="Agence de voyages">Agence de voyages</option>
            <option value="Assurance">Assurance</option>
            <option value="Import-export">Import-export</option>
            <option value="Service traiteur">Service traiteur</option>
            <option value="Services digital">Services digital</option>
            <option value="Formation">Formation</option>
            <option value="Bolou-hk">Bolou-hk (Direction)</option>
          </select>
        </div>
        
        {/* Bouton de validation */}
        <button 
          disabled={loading}
          className="w-full bg-[#54388e] text-white py-4 mt-2 rounded-xl font-bold text-sm hover:bg-[#432c72] shadow-lg shadow-[#54388e]/20 transition-all flex items-center justify-center gap-2 active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed"
        >
          {loading ? (
            <>
              <Loader2 className="animate-spin" size={18} />
              Enregistrement...
            </>
          ) : (
            "Confirmer l'ajout"
          )}
        </button>
      </form>
    </div>
  );
}