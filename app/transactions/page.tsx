// app/transactions/page.tsx
'use client';

import { useState, useEffect } from "react";
import { db } from "@/lib/firebase";
import { collection, onSnapshot, query, orderBy, addDoc, serverTimestamp, deleteDoc, doc } from "firebase/firestore";
import { Wallet, PlusCircle, ArrowUpCircle, ArrowDownCircle, Trash2, ChevronRight, ArrowLeft, Landmark, FileSpreadsheet, Download } from "lucide-react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import * as XLSX from 'xlsx'; // Import de la bibliothèque Excel

const SERVICES = [
  "Agence de voyages", "Assurance", "Import-export", "Service traiteur", "Services digital", "Formation", "Bolou-hk"
];

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState<any[]>([]);
  const [selectedService, setSelectedService] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({ libelle: '', montant: '', type: 'entrée' });

  useEffect(() => {
    const q = query(collection(db, "transactions"), orderBy("date", "desc"));
    const unsub = onSnapshot(q, (snapshot) => {
      setTransactions(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    return () => unsub();
  }, []);

  // --- FONCTION D'EXPORTATION EXCEL ---
  const exportToExcel = () => {
    const wb = XLSX.utils.book_new();

    // 1. Onglet Global
    const globalData = transactions.map(t => ({
      Date: format(new Date(t.date), 'dd/MM/yyyy HH:mm'),
      Service: t.service,
      Libellé: t.libelle,
      Type: t.type.toUpperCase(),
      Montant: t.montant,
      Devise: "FCFA"
    }));
    const wsGlobal = XLSX.utils.json_to_sheet(globalData);
    XLSX.utils.book_append_sheet(wb, wsGlobal, "Global_BOLOU_HK");

    // 2. Un onglet par service
    SERVICES.forEach(service => {
      const serviceData = transactions
        .filter(t => t.service === service)
        .map(t => ({
          Date: format(new Date(t.date), 'dd/MM/yyyy HH:mm'),
          Libellé: t.libelle,
          Type: t.type.toUpperCase(),
          Montant: t.montant
        }));
      
      if (serviceData.length > 0) {
        const wsService = XLSX.utils.json_to_sheet(serviceData);
        // On limite le nom de l'onglet à 31 car (limite Excel)
        XLSX.utils.book_append_sheet(wb, wsService, service.substring(0, 30));
      }
    });

    // Génération du fichier
    XLSX.writeFile(wb, `Rapport_Financier_BOLOU_HK_${format(new Date(), 'dd_MM_yyyy')}.xlsx`);
  };

  // Calculs Globaux
  const globalEntrees = transactions.filter(t => t.type === 'entrée').reduce((acc, curr) => acc + Number(curr.montant), 0);
  const globalSorties = transactions.filter(t => t.type === 'sortie').reduce((acc, curr) => acc + Number(curr.montant), 0);
  
  // Calculs par service sélectionné
  const filteredTransactions = selectedService 
    ? transactions.filter(t => t.service === selectedService)
    : transactions;

  const serviceEntrees = filteredTransactions.filter(t => t.type === 'entrée').reduce((acc, curr) => acc + Number(curr.montant), 0);
  const serviceSorties = filteredTransactions.filter(t => t.type === 'sortie').reduce((acc, curr) => acc + Number(curr.montant), 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.libelle || !formData.montant || !selectedService) return;
    setLoading(true);
    try {
      await addDoc(collection(db, "transactions"), {
        ...formData,
        service: selectedService,
        montant: Number(formData.montant),
        date: new Date().toISOString(),
        createdAt: serverTimestamp()
      });
      setFormData({ libelle: '', montant: '', type: 'entrée' });
    } catch (error) { console.error(error); } finally { setLoading(false); }
  };

  return (
    <div className="space-y-8">
      {/* 1. Header & Solde Global */}
      <div className="bg-[#54388e] p-8 rounded-[2.5rem] text-white shadow-xl flex flex-col md:flex-row justify-between items-center gap-6 relative overflow-hidden">
        <div className="relative z-10">
          <p className="text-white/60 text-[10px] font-black uppercase tracking-widest mb-1">Trésorerie Globale BOLOU-HK</p>
          <h2 className="text-4xl font-black">{(globalEntrees - globalSorties).toLocaleString()} <span className="text-sm font-normal">FCFA</span></h2>
          
          {/* BOUTON EXCEL - Uniquement en vue principale */}
          {!selectedService && (
            <button 
                onClick={exportToExcel}
                className="mt-4 flex items-center gap-2 bg-white/10 hover:bg-white/20 border border-white/20 px-4 py-2 rounded-xl text-xs font-bold transition-all"
            >
                <FileSpreadsheet size={16} className="text-green-400" />
                Exporter le rapport Excel
            </button>
          )}
        </div>

        <div className="flex gap-6 relative z-10 bg-white/5 p-4 rounded-3xl backdrop-blur-sm">
            <div className="text-right">
                <p className="text-[10px] font-bold text-green-400 uppercase">Entrées</p>
                <p className="font-bold text-xl">+{globalEntrees.toLocaleString()}</p>
            </div>
            <div className="w-[1px] bg-white/10 h-10 my-auto"></div>
            <div className="text-right">
                <p className="text-[10px] font-bold text-red-400 uppercase">Sorties</p>
                <p className="font-bold text-xl">-{globalSorties.toLocaleString()}</p>
            </div>
        </div>
      </div>

      {!selectedService ? (
        /* 2. VUE PAR SERVICES */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {SERVICES.map((service) => {
            const sEntrees = transactions.filter(t => t.service === service && t.type === 'entrée').reduce((acc, curr) => acc + Number(curr.montant), 0);
            const sSorties = transactions.filter(t => t.service === service && t.type === 'sortie').reduce((acc, curr) => acc + Number(curr.montant), 0);
            return (
              <button 
                key={service}
                onClick={() => setSelectedService(service)}
                className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm hover:shadow-xl hover:scale-[1.02] transition-all text-left group"
              >
                <div className="flex justify-between items-start mb-4">
                    <div className="p-3 bg-slate-50 rounded-2xl text-[#54388e] group-hover:bg-[#54388e] group-hover:text-white transition-colors">
                        <Landmark size={24} />
                    </div>
                    <ChevronRight className="text-slate-300" />
                </div>
                <h3 className="font-bold text-slate-800 mb-4">{service}</h3>
                <div className="space-y-1">
                    <div className="flex justify-between text-[10px] font-bold uppercase">
                        <span className="text-slate-400">Solde local</span>
                        <span className={(sEntrees - sSorties) >= 0 ? "text-green-600" : "text-red-600"}>
                            {(sEntrees - sSorties).toLocaleString()} FCFA
                        </span>
                    </div>
                    <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                        <div className="bg-[#54388e] h-full" style={{ width: '100%' }}></div>
                    </div>
                </div>
              </button>
            )
          })}
        </div>
      ) : (
        /* 3. VUE DÉTAILLÉE */
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="flex justify-between items-center mb-6">
            <button 
                onClick={() => setSelectedService(null)}
                className="flex items-center gap-2 text-sm font-bold text-[#54388e] hover:underline"
            >
                <ArrowLeft size={16} /> Retour à la vision globale
            </button>
            
            {/* Bouton Excel spécifique au service */}
            <button 
                onClick={exportToExcel}
                className="flex items-center gap-2 bg-green-50 text-green-700 px-4 py-2 rounded-xl text-xs font-bold hover:bg-green-100 transition-all border border-green-100"
            >
                <Download size={14} /> Rapport .xlsx
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm h-fit">
              <h3 className="text-lg font-bold text-slate-800 mb-6 uppercase text-[12px] tracking-widest text-slate-400">Nouvelle Opération</h3>
              <form onSubmit={handleSubmit} className="space-y-4">
                <input 
                  type="text" placeholder="Libellé..." required
                  className="w-full p-4 bg-slate-50 rounded-2xl border border-slate-100 text-sm outline-none focus:border-[#54388e]"
                  value={formData.libelle} onChange={e => setFormData({...formData, libelle: e.target.value})}
                />
                <input 
                  type="number" placeholder="Montant (FCFA)..." required
                  className="w-full p-4 bg-slate-50 rounded-2xl border border-slate-100 text-sm outline-none focus:border-[#54388e]"
                  value={formData.montant} onChange={e => setFormData({...formData, montant: e.target.value})}
                />
                <div className="grid grid-cols-2 gap-2">
                  <button type="button" onClick={() => setFormData({...formData, type: 'entrée'})} className={`p-3 rounded-xl text-xs font-bold ${formData.type === 'entrée' ? 'bg-green-600 text-white shadow-lg shadow-green-200' : 'bg-slate-50 text-slate-400'}`}>Entrée</button>
                  <button type="button" onClick={() => setFormData({...formData, type: 'sortie'})} className={`p-3 rounded-xl text-xs font-bold ${formData.type === 'sortie' ? 'bg-red-600 text-white shadow-lg shadow-red-200' : 'bg-slate-50 text-slate-400'}`}>Sortie</button>
                </div>
                <button disabled={loading} className="w-full bg-[#54388e] text-white py-4 rounded-2xl font-bold text-sm shadow-lg shadow-[#54388e]/20 hover:scale-[1.02] transition-all">
                  {loading ? "Enregistrement..." : "Valider l'opération"}
                </button>
              </form>
            </div>

            <div className="lg:col-span-2 space-y-4">
                <div className="flex justify-between items-end mb-4 px-2">
                  <h4 className="font-bold text-slate-800">Historique - {selectedService}</h4>
                  <div className="text-right">
                      <p className="text-[10px] font-black text-slate-400 uppercase">Total Net Service</p>
                      <p className="text-xl font-black text-[#54388e]">{(serviceEntrees - serviceSorties).toLocaleString()} FCFA</p>
                  </div>
                </div>
                {filteredTransactions.length === 0 ? (
                    <div className="p-20 text-center bg-slate-50 rounded-[2.5rem] border-2 border-dashed border-slate-200">
                        <p className="text-slate-400 font-medium italic">Aucune transaction enregistrée pour ce service.</p>
                    </div>
                ) : (
                    filteredTransactions.map((t) => (
                        <div key={t.id} className="flex items-center justify-between p-5 bg-white rounded-2xl border border-slate-100 group hover:shadow-md transition-all">
                           <div className="flex items-center gap-4">
                               <div className={`p-2 rounded-lg ${t.type === 'entrée' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                                   {t.type === 'entrée' ? <ArrowUpCircle size={18} /> : <ArrowDownCircle size={18} />}
                               </div>
                               <div>
                                   <p className="text-sm font-bold text-slate-700">{t.libelle}</p>
                                   <p className="text-[10px] text-slate-400 font-medium">{format(new Date(t.date), 'dd MMMM yyyy à HH:mm', { locale: fr })}</p>
                               </div>
                           </div>
                           <div className="flex items-center gap-4">
                               <span className={`font-black text-sm ${t.type === 'entrée' ? 'text-green-600' : 'text-red-600'}`}>
                                   {t.type === 'entrée' ? '+' : '-'} {t.montant.toLocaleString()}
                               </span>
                               <button onClick={async () => { if(confirm("Supprimer cette opération définitivement ?")) await deleteDoc(doc(db, "transactions", t.id)) }} className="opacity-0 group-hover:opacity-100 p-2 text-slate-300 hover:text-red-500 transition-all">
                                   <Trash2 size={16} />
                               </button>
                           </div>
                        </div>
                      ))
                )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}