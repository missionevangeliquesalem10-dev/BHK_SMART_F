// app/compte/page.tsx
'use client';

import { useState, useEffect } from "react";
import { db } from "@/lib/firebase";
import { doc, onSnapshot, updateDoc, setDoc } from "firebase/firestore";
import { Building2, MapPin, Globe, CreditCard, Save, Loader2, Camera } from "lucide-react";

export default function ComptePage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [companyData, setCompanyData] = useState({
    nom: "BOLOU-HK SARL",
    adresse: "Abidjan, Côte d'Ivoire",
    rccm: "",
    telephone: "",
    email: "",
    website: "www.bolouhk.ci"
  });

  useEffect(() => {
    // Récupération des paramètres de l'entreprise
    const unsub = onSnapshot(doc(db, "settings", "company"), (docSnap) => {
      if (docSnap.exists()) {
        setCompanyData(docSnap.data() as any);
      }
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      await setDoc(doc(db, "settings", "company"), companyData);
      alert("Informations mises à jour avec succès !");
    } catch (error) {
      console.error(error);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="flex justify-center py-20"><Loader2 className="animate-spin text-slate-300" /></div>;

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Paramètres du Compte</h1>
        <p className="text-sm text-slate-500 font-medium">Configurez l'identité visuelle et légale de BOLOU-HK</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        
        {/* COLONNE GAUCHE : LOGO */}
        <div className="md:col-span-1 space-y-6">
          <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm text-center">
            <div className="relative w-32 h-32 mx-auto mb-4">
              <div className="w-full h-full rounded-[2rem] bg-slate-50 flex items-center justify-center text-[#54388e] border-2 border-dashed border-slate-200">
                <Building2 size={48} />
              </div>
              <button className="absolute bottom-0 right-0 p-2 bg-[#54388e] text-white rounded-xl shadow-lg border-4 border-white">
                <Camera size={16} />
              </button>
            </div>
            <h3 className="font-bold text-slate-800">{companyData.nom}</h3>
            <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mt-1">Logo Officiel</p>
          </div>
        </div>

        {/* COLONNE DROITE : FORMULAIRE */}
        <div className="md:col-span-2 space-y-6">
          <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-6">
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-slate-400 ml-2">Nom de la société</label>
                <div className="relative">
                  <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                  <input 
                    className="w-full pl-12 p-4 bg-slate-50 rounded-2xl border border-slate-100 outline-none focus:border-[#54388e]"
                    value={companyData.nom}
                    onChange={(e) => setCompanyData({...companyData, nom: e.target.value})}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-slate-400 ml-2">Numéro RCCM</label>
                <div className="relative">
                  <CreditCard className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                  <input 
                    placeholder="Ex: CI-ABJ-03..."
                    className="w-full pl-12 p-4 bg-slate-50 rounded-2xl border border-slate-100 outline-none focus:border-[#54388e]"
                    value={companyData.rccm}
                    onChange={(e) => setCompanyData({...companyData, rccm: e.target.value})}
                  />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase text-slate-400 ml-2">Adresse du siège</label>
              <div className="relative">
                <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                <input 
                  className="w-full pl-12 p-4 bg-slate-50 rounded-2xl border border-slate-100 outline-none focus:border-[#54388e]"
                  value={companyData.adresse}
                  onChange={(e) => setCompanyData({...companyData, adresse: e.target.value})}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-slate-400 ml-2">Site Web</label>
                <div className="relative">
                  <Globe className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                  <input 
                    className="w-full pl-12 p-4 bg-slate-50 rounded-2xl border border-slate-100 outline-none focus:border-[#54388e]"
                    value={companyData.website}
                    onChange={(e) => setCompanyData({...companyData, website: e.target.value})}
                  />
                </div>
              </div>
              <div className="space-y-2 flex items-end">
                <button 
                  onClick={handleSave}
                  disabled={saving}
                  className="w-full bg-[#54388e] text-white p-4 rounded-2xl font-bold flex items-center justify-center gap-2 shadow-lg shadow-purple-100 hover:bg-[#432c72] transition-all"
                >
                  {saving ? <Loader2 className="animate-spin" /> : <><Save size={18} /> Enregistrer les réglages</>}
                </button>
              </div>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}