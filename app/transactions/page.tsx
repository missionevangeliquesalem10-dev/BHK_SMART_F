'use client';

import { useState, useEffect } from "react";
import { db } from "@/lib/firebase";
import { 
  collection, onSnapshot, query, orderBy, addDoc, 
  serverTimestamp, deleteDoc, doc 
} from "firebase/firestore";
import { 
  Wallet, Trash2, ArrowLeft, Landmark, FileSpreadsheet, 
  Download, TrendingUp, TrendingDown, Calendar, PieChart 
} from "lucide-react";
import { format, startOfMonth, endOfMonth, isValid } from "date-fns";
import { fr } from "date-fns/locale";
import * as XLSX from 'xlsx';

const SERVICES = [
  "Agence de voyages", "Assurance", "Import-export", 
  "Service traiteur", "Services digital", "Formation", "Bolou-hk"
];

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState<any[]>([]);
  const [selectedService, setSelectedService] = useState<string | null>(null);
  const [selectedMonth, setSelectedMonth] = useState(new Date());
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({ libelle: '', montant: '', type: 'entrée' });

  // --- ÉCOUTE TEMPS RÉEL FIREBASE ---
  useEffect(() => {
    const q = query(collection(db, "transactions"), orderBy("date", "desc"));
    const unsub = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ 
        id: doc.id, 
        ...doc.data() 
      }));
      setTransactions(data);
    }, (error) => {
      console.error("Erreur de flux :", error);
    });
    return () => unsub();
  }, []);

  // --- LOGIQUE DE FILTRAGE ---
  const monthlyTransactions = transactions.filter(t => {
    if (!t.date) return false;
    const d = new Date(t.date);
    return isValid(d) && 
           d >= startOfMonth(selectedMonth) && 
           d <= endOfMonth(selectedMonth);
  });

  const filteredTransactions = selectedService 
    ? monthlyTransactions.filter(t => t.service === selectedService)
    : monthlyTransactions;

  // --- CALCULS FINANCIERS ---
  const stats = (data: any[]) => ({
    entrees: data.filter(t => t.type === 'entrée').reduce((acc, curr) => acc + Number(curr.montant || 0), 0),
    sorties: data.filter(t => t.type === 'sortie').reduce((acc, curr) => acc + Number(curr.montant || 0), 0),
  });

  const globalStats = stats(monthlyTransactions);
  const serviceStats = stats(filteredTransactions);

  // --- EXPORT EXCEL ---
  const exportToExcel = () => {
    const wb = XLSX.utils.book_new();
    const dataToExport = transactions.map(t => ({
      Date: format(new Date(t.date), 'dd/MM/yyyy HH:mm'),
      Service: t.service || 'N/A',
      Libellé: t.libelle,
      Type: t.type?.toUpperCase(),
      Montant: t.montant,
    }));
    const ws = XLSX.utils.json_to_sheet(dataToExport);
    XLSX.utils.book_append_sheet(wb, ws, "Transactions_BHK");
    XLSX.writeFile(wb, `Rapport_BHK_${format(selectedMonth, 'MM_yyyy')}.xlsx`);
  };

  // --- SOUMISSION ---
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.libelle || !formData.montant || !selectedService) {
      return alert("Veuillez remplir tous les champs.");
    }

    setLoading(true);
    try {
      await addDoc(collection(db, "transactions"), {
        libelle: formData.libelle.trim(),
        montant: Number(formData.montant),
        type: formData.type,
        service: selectedService,
        date: new Date().toISOString(),
        createdAt: serverTimestamp()
      });
      setFormData({ libelle: '', montant: '', type: 'entrée' });
    } catch (error: any) {
      alert("Erreur : " + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      
      {/* HEADER : RÉSUMÉ MENSUEL */}
      <div className="bg-[#54388e] p-10 rounded-[3rem] text-white shadow-2xl relative overflow-hidden">
        <div className="absolute top-[-20%] right-[-10%] w-64 h-64 bg-white/5 rounded-full blur-3xl"></div>
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-center gap-8">
          <div>
            <span className="bg-white/20 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center gap-1 mb-3 w-fit">
              <Calendar size={12} /> {format(selectedMonth, 'MMMM yyyy', { locale: fr })}
            </span>
            <p className="text-white/60 text-xs font-bold uppercase mb-1">Trésorerie Nette</p>
            <h2 className="text-5xl font-black tracking-tighter">
              {(globalStats.entrees - globalStats.sorties).toLocaleString()} <span className="text-lg font-light text-white/50">FCFA</span>
            </h2>
            <div className="mt-6 flex gap-3">
               <input 
                 type="month" 
                 value={format(selectedMonth, 'yyyy-MM')}
                 onChange={(e) => setSelectedMonth(new Date(e.target.value))}
                 className="bg-white/10 hover:bg-white/20 border border-white/20 rounded-xl px-4 py-2 text-xs font-bold outline-none transition-all"
               />
               <button onClick={exportToExcel} className="flex items-center gap-2 bg-green-500 hover:bg-green-600 text-white px-5 py-2 rounded-xl text-xs font-bold transition-all">
                  <FileSpreadsheet size={16} /> Exporter
               </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white/10 backdrop-blur-md p-6 rounded-[2rem] border border-white/10">
                <TrendingUp className="text-green-400 mb-2" size={20} />
                <p className="text-[10px] font-bold text-white/50 uppercase">Entrées</p>
                <p className="text-xl font-black text-green-400">+{globalStats.entrees.toLocaleString()}</p>
            </div>
            <div className="bg-white/10 backdrop-blur-md p-6 rounded-[2rem] border border-white/10">
                <TrendingDown className="text-red-400 mb-2" size={20} />
                <p className="text-[10px] font-bold text-white/50 uppercase">Sorties</p>
                <p className="text-xl font-black text-red-400">-{globalStats.sorties.toLocaleString()}</p>
            </div>
          </div>
        </div>
      </div>

      {!selectedService ? (
        /* GRILLE DES SERVICES */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {SERVICES.map((service) => {
            const sTrans = monthlyTransactions.filter(t => t.service === service);
            const sSolde = stats(sTrans).entrees - stats(sTrans).sorties;
            return (
              <button key={service} onClick={() => setSelectedService(service)} className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-xl hover:translate-y-[-5px] transition-all text-left group">
                <div className="flex justify-between items-start mb-6">
                    <div className="p-4 bg-slate-50 rounded-2xl text-[#54388e] group-hover:bg-[#54388e] group-hover:text-white transition-all">
                        <Landmark size={28} />
                    </div>
                </div>
                <h3 className="font-black text-slate-800 text-lg mb-1">{service}</h3>
                <div className="bg-slate-50 p-4 rounded-2xl mt-4">
                    <div className="flex justify-between items-center">
                        <span className="text-[10px] font-bold text-slate-400 uppercase">Solde Mois</span>
                        <span className={`text-sm font-black ${sSolde >= 0 ? "text-green-600" : "text-red-600"}`}>
                            {sSolde.toLocaleString()} F
                        </span>
                    </div>
                </div>
              </button>
            );
          })}
        </div>
      ) : (
        /* VUE DÉTAILLÉE PAR SERVICE */
        <div className="animate-in slide-in-from-right-10 duration-500">
          <div className="flex justify-between items-center mb-8">
            <button onClick={() => setSelectedService(null)} className="flex items-center gap-3 bg-white px-6 py-3 rounded-2xl shadow-sm border border-slate-100 text-sm font-black text-[#54388e] hover:bg-slate-50 transition-all">
                <ArrowLeft size={18} /> Retour
            </button>
            <h2 className="text-xl font-black text-slate-800 uppercase tracking-tighter">{selectedService}</h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* FORMULAIRE DE SAISIE */}
            <div className="bg-white p-8 rounded-[3rem] border border-slate-100 shadow-sm h-fit sticky top-8">
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-6">Nouvelle Opération</h3>
              <form onSubmit={handleSubmit} className="space-y-4">
                <input 
                  type="text" placeholder="Description" required
                  className="w-full p-4 bg-slate-50 rounded-2xl border border-slate-100 text-sm font-bold outline-none focus:border-[#54388e] transition-all"
                  value={formData.libelle} onChange={e => setFormData({...formData, libelle: e.target.value})}
                />
                <input 
                  type="number" placeholder="Montant" required
                  className="w-full p-4 bg-slate-50 rounded-2xl border border-slate-100 text-lg font-black outline-none focus:border-[#54388e] transition-all"
                  value={formData.montant} onChange={e => setFormData({...formData, montant: e.target.value})}
                />
                <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-2xl">
                  <button type="button" onClick={() => setFormData({...formData, type: 'entrée'})} className={`py-3 rounded-xl text-[10px] font-black ${formData.type === 'entrée' ? 'bg-white text-green-600 shadow-sm' : 'text-slate-400'}`}>ENTRÉE</button>
                  <button type="button" onClick={() => setFormData({...formData, type: 'sortie'})} className={`py-3 rounded-xl text-[10px] font-black ${formData.type === 'sortie' ? 'bg-white text-red-600 shadow-sm' : 'text-slate-400'}`}>SORTIE</button>
                </div>
                <button disabled={loading} className="w-full bg-[#54388e] text-white py-5 rounded-2xl font-black text-sm shadow-xl shadow-[#54388e]/20 active:scale-95 transition-all">
                  {loading ? "EN COURS..." : "VALIDER"}
                </button>
              </form>
            </div>

            {/* LISTE DES TRANSACTIONS */}
            <div className="lg:col-span-2 space-y-4">
                {filteredTransactions.length === 0 ? (
                    <div className="p-20 text-center bg-white rounded-[3rem] border-2 border-dashed border-slate-100 text-slate-300 font-bold">
                        Aucune opération ce mois-ci.
                    </div>
                ) : (
                    filteredTransactions.map((t) => (
                        <div key={t.id} className="flex items-center justify-between p-6 bg-white rounded-3xl border border-slate-100 hover:shadow-lg transition-all group">
                            <div className="flex items-center gap-5">
                                <div className={`p-4 rounded-2xl ${t.type === 'entrée' ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}>
                                    {t.type === 'entrée' ? <TrendingUp size={20} /> : <TrendingDown size={20} />}
                                </div>
                                <div>
                                    <p className="text-sm font-black text-slate-800">{t.libelle}</p>
                                    <p className="text-[10px] text-slate-400 font-bold uppercase">{format(new Date(t.date), 'dd MMMM yyyy à HH:mm', { locale: fr })}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-6">
                                <span className={`font-black text-lg ${t.type === 'entrée' ? 'text-green-600' : 'text-red-600'}`}>
                                    {t.type === 'entrée' ? '+' : '-'} {Number(t.montant).toLocaleString()}
                                </span>
                                <button onClick={async () => { if(confirm("Supprimer ?")) await deleteDoc(doc(db, "transactions", t.id)) }} className="p-2 text-slate-200 hover:text-red-500 transition-colors">
                                    <Trash2 size={18} />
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