// app/settings/page.tsx
'use client';

import { useState, useEffect } from "react";
import { db } from "@/lib/firebase";
import { doc, onSnapshot, setDoc } from "firebase/firestore";
import { 
  Settings as SettingsIcon, 
  Bell, 
  Lock, 
  Languages, 
  DollarSign, 
  Save, 
  Loader2,
  Database
} from "lucide-react";

export default function SettingsPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [settings, setSettings] = useState({
    devise: "FCFA",
    langue: "Français",
    notificationsEmail: true,
    autoBackup: true,
    formatDate: "DD/MM/YYYY"
  });

  useEffect(() => {
    const unsub = onSnapshot(doc(db, "settings", "app_config"), (docSnap) => {
      if (docSnap.exists()) {
        setSettings(docSnap.data() as any);
      }
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      await setDoc(doc(db, "settings", "app_config"), settings);
      alert("Paramètres mis à jour !");
    } catch (error) {
      console.error(error);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="flex justify-center py-20"><Loader2 className="animate-spin text-slate-300" /></div>;

  return (
    <div className="max-w-3xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-800 font-sans">Configuration Système</h1>
        <p className="text-sm text-slate-500 font-medium">Gérez les préférences globales de votre interface BOLOU-HK</p>
      </div>

      <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm divide-y divide-slate-50">
        
        {/* SECTION DEVISE & RÉGION */}
        <div className="p-8 space-y-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
              <Languages size={18} />
            </div>
            <h2 className="font-bold text-slate-700">Régional & Devise</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase text-slate-400 ml-2">Devise par défaut</label>
              <select 
                className="w-full p-4 bg-slate-50 rounded-2xl border border-slate-100 outline-none focus:border-[#54388e] text-sm font-bold"
                value={settings.devise}
                onChange={(e) => setSettings({...settings, devise: e.target.value})}
              >
                <option value="FCFA">FCFA (XOF)</option>
                <option value="EUR">Euro (€)</option>
                <option value="USD">Dollar ($)</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase text-slate-400 ml-2">Format de date</label>
              <select 
                className="w-full p-4 bg-slate-50 rounded-2xl border border-slate-100 outline-none text-sm font-bold"
                value={settings.formatDate}
                onChange={(e) => setSettings({...settings, formatDate: e.target.value})}
              >
                <option value="DD/MM/YYYY">JJ/MM/AAAA</option>
                <option value="YYYY-MM-DD">AAAA-MM-JJ</option>
              </select>
            </div>
          </div>
        </div>

        {/* SECTION NOTIFICATIONS */}
        <div className="p-8 space-y-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-orange-50 text-orange-600 rounded-lg">
              <Bell size={18} />
            </div>
            <h2 className="font-bold text-slate-700">Notifications</h2>
          </div>
          
          <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl">
            <div>
              <p className="text-sm font-bold text-slate-700">Alertes par Email</p>
              <p className="text-xs text-slate-400">Recevoir un rapport quotidien des activités</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input 
                type="checkbox" 
                className="sr-only peer"
                checked={settings.notificationsEmail}
                onChange={(e) => setSettings({...settings, notificationsEmail: e.target.checked})}
              />
              <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#54388e]"></div>
            </label>
          </div>
        </div>

        {/* SECTION SAUVEGARDE */}
        <div className="p-8 space-y-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-green-50 text-green-600 rounded-lg">
              <Database size={18} />
            </div>
            <h2 className="font-bold text-slate-700">Données & Sécurité</h2>
          </div>
          
          <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl">
            <div>
              <p className="text-sm font-bold text-slate-700">Sauvegarde automatique</p>
              <p className="text-xs text-slate-400">Synchronisation Cloud en temps réel activée</p>
            </div>
            <div className="text-green-500 font-black text-[10px] uppercase">Actif</div>
          </div>
        </div>

        {/* BOUTON SAUVEGARDE */}
        <div className="p-8 bg-slate-50/50 flex justify-end">
          <button 
            onClick={handleSave}
            disabled={saving}
            className="bg-[#54388e] text-white px-8 py-4 rounded-2xl font-bold flex items-center gap-2 shadow-lg hover:bg-[#432c72] transition-all disabled:opacity-50"
          >
            {saving ? <Loader2 className="animate-spin" /> : <><Save size={18} /> Appliquer les changements</>}
          </button>
        </div>

      </div>
    </div>
  );
}