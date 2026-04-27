'use client';

import { useState, useEffect } from "react";
import { db } from "@/lib/firebase";
import { collection, onSnapshot, query, orderBy, addDoc, serverTimestamp, deleteDoc, doc } from "firebase/firestore";
import { Wallet, PlusCircle, ArrowUpCircle, ArrowDownCircle, Trash2, ChevronRight, ArrowLeft, Landmark, FileSpreadsheet, Download, TrendingUp, TrendingDown, Calendar, PieChart } from "lucide-react";
import { format, startOfMonth, endOfMonth } from "date-fns";
import { fr } from "date-fns/locale";
import * as XLSX from 'xlsx';

const SERVICES = [
  "Agence de voyages", "Assurance", "Import-export", "Service traiteur", "Services digital", "Formation", "Bolou-hk"
];

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState<any[]>([]);
  const [selectedService, setSelectedService] = useState<string | null>(null);
  const [selectedMonth, setSelectedMonth] = useState(new Date()); // Enrichissement : Filtre temporel
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({ libelle: '', montant: '', type: 'entrée' });

  useEffect(() => {
    const q = query(collection(db, "transactions"), orderBy("date", "desc"));
    const unsub = onSnapshot(q, (snapshot) => {
      setTransactions(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    return () => unsub();
  }, []);

  // --- FILTRAGE PAR MOIS ---
  const currentMonthStart = startOfMonth(selectedMonth);
  const currentMonthEnd = endOfMonth(selectedMonth);

  const monthlyTransactions = transactions.filter(t => {
    const d = new Date(t.date);
    return d >= currentMonthStart && d <= currentMonthEnd;
  });

  // --- EXPORTATION EXCEL ---
  const exportToExcel = () => {
    const wb = XLSX.utils.book_new();
    const globalData = transactions.map(t => ({
      Date: format(new Date(t.date), 'dd/MM/yyyy HH:mm'),
      Service: t.service,
      Libellé: t.libelle,
      Type: t.type.toUpperCase(),
      Montant: t.montant,
    }));
    const wsGlobal = XLSX.utils.json_to_sheet(globalData);
    XLSX.utils.book_append_sheet(wb, wsGlobal, "Global_BOLOU_HK");

    SERVICES.forEach(service => {
      const serviceData = transactions.filter(t => t.service === service).map(t => ({
          Date: format(new Date(t.date), 'dd/MM/yyyy HH:mm'),
          Libellé: t.libelle,
          Type: t.type.toUpperCase(),
          Montant: t.montant
      }));
      if (serviceData.length > 0) {
        const wsService = XLSX.utils.json_to_sheet(serviceData);
        XLSX.utils.book_append_sheet(wb, wsService, service.substring(0, 30));
      }
    });
    XLSX.writeFile(wb, `Rapport_Financier_${format(new Date(), 'dd_MM_yyyy')}.xlsx`);
  };

  // Calculs Globaux (sur le mois sélectionné pour plus de précision)
  const globalEntrees = monthlyTransactions.filter(t => t.type === 'entrée').reduce((acc, curr) => acc + Number(curr.montant), 0);
  const globalSorties = monthlyTransactions.filter(t => t.type === 'sortie').reduce((acc, curr) => acc + Number(curr.montant), 0);
  
  // Calculs par service
  const filteredTransactions = selectedService 
    ? monthlyTransactions.filter(t => t.service === selectedService)
    : monthlyTransactions;

  const serviceEntrees = filteredTransactions.filter(t => t.type === 'entrée').reduce((acc, curr) => acc + Number(curr.montant), 0);
  const serviceSorties = filteredTransactions.filter(t => t.type === 'sortie').reduce((acc, curr) => acc + Number(curr.montant), 0);

 const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // 1. Vérification stricte des données avant envoi
    if (!formData.libelle || !formData.montant || !selectedService) {
      alert("Veuillez remplir tous les champs et sélectionner un service.");
      return;
    }

    setLoading(true);
    try {
      // 2. Création de l'objet de transaction
      const transactionData = {
        libelle: formData.libelle.trim(),
        montant: Number(formData.montant),
        type: formData.type,
        service: selectedService, // Vérifie que selectedService n'est pas nul ici
        date: new Date().toISOString(), // Format ISO pour le filtrage
        createdAt: serverTimestamp()   // Pour le tri Firebase
      };

      console.log("Tentative d'enregistrement :", transactionData);

      await addDoc(collection(db, "transactions"), transactionData);
      
      // 3. Reset du formulaire après succès
      setFormData({ libelle: '', montant: '', type: 'entrée' });
      console.log("Enregistrement réussi !");
      
    } catch (error: any) {
      console.error("Erreur Firebase détaillée :", error.message);
      alert("Erreur lors de l'enregistrement : " + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      
      {/* 1. HEADER ENRICHI */}
      <div className="bg-[#54388e] p-10 rounded-[3rem] text-white shadow-2xl relative overflow-hidden">
        {/* Décoration de fond */}
        <div className="absolute top-[-20%] right-[-10%] w-64 h-64 bg-white/5 rounded-full blur-3xl"></div>
        
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-center gap-8">
          <div>
            <div className="flex items-center gap-2 mb-3">
               <span className="bg-white/20 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center gap-1">
                 <Calendar size={12} /> {format(selectedMonth, 'MMMM yyyy', { locale: fr })}
               </span>
            </div>
            <p className="text-white/60 text-xs font-bold uppercase mb-1">Trésorerie Nette du Mois</p>
            <h2 className="text-5xl font-black tracking-tighter">
              {(globalEntrees - globalSorties).toLocaleString()} <span className="text-lg font-light text-white/50">FCFA</span>
            </h2>
            
            <div className="mt-6 flex gap-3">
               <input 
                 type="month" 
                 value={format(selectedMonth, 'yyyy-MM')}
                 onChange={(e) => setSelectedMonth(new Date(e.target.value))}
                 className="bg-white/10 hover:bg-white/20 border border-white/20 rounded-xl px-4 py-2 text-xs font-bold outline-none transition-all cursor-pointer"
               />
               {!selectedService && (
                <button onClick={exportToExcel} className="flex items-center gap-2 bg-green-500 hover:bg-green-600 text-white px-5 py-2 rounded-xl text-xs font-bold transition-all shadow-lg shadow-green-900/20">
                    <FileSpreadsheet size={16} /> Exporter
                </button>
               )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 w-full md:w-auto">
            <div className="bg-white/10 backdrop-blur-md p-6 rounded-[2rem] border border-white/10 min-w-[160px]">
                <TrendingUp className="text-green-400 mb-2" size={20} />
                <p className="text-[10px] font-bold text-white/50 uppercase">Total Entrées</p>
                <p className="text-xl font-black text-green-400">+{globalEntrees.toLocaleString()}</p>
            </div>
            <div className="bg-white/10 backdrop-blur-md p-6 rounded-[2rem] border border-white/10 min-w-[160px]">
                <TrendingDown className="text-red-400 mb-2" size={20} />
                <p className="text-[10px] font-bold text-white/50 uppercase">Total Sorties</p>
                <p className="text-xl font-black text-red-400">-{globalSorties.toLocaleString()}</p>
            </div>
          </div>
        </div>
      </div>

      {!selectedService ? (
        /* 2. VUE PAR SERVICES AVEC BADGES */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {SERVICES.map((service) => {
            const sEntrees = monthlyTransactions.filter(t => t.service === service && t.type === 'entrée').reduce((acc, curr) => acc + Number(curr.montant), 0);
            const sSorties = monthlyTransactions.filter(t => t.service === service && t.type === 'sortie').reduce((acc, curr) => acc + Number(curr.montant), 0);
            const solde = sEntrees - sSorties;
            
            return (
              <button 
                key={service}
                onClick={() => setSelectedService(service)}
                className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-2xl hover:translate-y-[-5px] transition-all text-left group relative overflow-hidden"
              >
                <div className="flex justify-between items-start mb-6">
                    <div className="p-4 bg-slate-50 rounded-2xl text-[#54388e] group-hover:bg-[#54388e] group-hover:text-white transition-all shadow-inner">
                        <Landmark size={28} />
                    </div>
                    {solde > 0 && <span className="bg-green-100 text-green-700 text-[9px] font-black px-3 py-1 rounded-full uppercase">Rentable</span>}
                </div>
                
                <h3 className="font-black text-slate-800 text-lg mb-1">{service}</h3>
                <p className="text-[10px] text-slate-400 font-bold uppercase mb-4 tracking-tighter">Détails financiers du mois</p>
                
                <div className="bg-slate-50 p-4 rounded-2xl space-y-2">
                    <div className="flex justify-between items-center">
                        <span className="text-[10px] font-bold text-slate-400 uppercase">Solde</span>
                        <span className={`text-sm font-black ${solde >= 0 ? "text-green-600" : "text-red-600"}`}>
                            {solde.toLocaleString()} FCFA
                        </span>
                    </div>
                    <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                        <div className={`h-full transition-all duration-1000 ${solde >= 0 ? 'bg-green-500' : 'bg-red-500'}`} style={{ width: '100%' }}></div>
                    </div>
                </div>
              </button>
            )
          })}
        </div>
      ) : (
        /* 3. VUE DÉTAILLÉE ENRICHIE */
        <div className="animate-in slide-in-from-right-10 duration-500">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
            <button onClick={() => setSelectedService(null)} className="group flex items-center gap-3 bg-white px-6 py-3 rounded-2xl shadow-sm border border-slate-100 text-sm font-black text-[#54388e] transition-all hover:bg-slate-50">
                <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" /> Retour au menu
            </button>
            
            <div className="flex items-center gap-4 bg-white p-2 rounded-2xl border border-slate-100 shadow-sm">
                <div className="px-4 py-2 bg-green-50 rounded-xl">
                    <p className="text-[9px] font-black text-green-600 uppercase">Entrées</p>
                    <p className="text-sm font-black">+{serviceEntrees.toLocaleString()}</p>
                </div>
                <div className="px-4 py-2 bg-red-50 rounded-xl">
                    <p className="text-[9px] font-black text-red-600 uppercase">Sorties</p>
                    <p className="text-sm font-black">-{serviceSorties.toLocaleString()}</p>
                </div>
                <button onClick={exportToExcel} className="p-3 text-slate-400 hover:text-green-600 transition-colors">
                    <Download size={20} />
                </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="bg-white p-8 rounded-[3rem] border border-slate-100 shadow-sm h-fit sticky top-8">
              <div className="flex items-center gap-2 mb-8">
                  <div className="w-2 h-8 bg-[#54388e] rounded-full"></div>
                  <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest">Nouvelle Saisie</h3>
              </div>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase ml-2">Description</label>
                    <input 
                      type="text" placeholder="Ex: Achat matériel..." required
                      className="w-full p-4 bg-slate-50 rounded-2xl border border-slate-100 text-sm font-bold outline-none focus:border-[#54388e] focus:bg-white transition-all"
                      value={formData.libelle} onChange={e => setFormData({...formData, libelle: e.target.value})}
                    />
                </div>
                <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase ml-2">Montant (FCFA)</label>
                    <input 
                      type="number" placeholder="0" required
                      className="w-full p-4 bg-slate-50 rounded-2xl border border-slate-100 text-lg font-black outline-none focus:border-[#54388e] focus:bg-white transition-all"
                      value={formData.montant} onChange={e => setFormData({...formData, montant: e.target.value})}
                    />
                </div>
                <div className="grid grid-cols-2 gap-3 p-1 bg-slate-100 rounded-2xl">
                  <button type="button" onClick={() => setFormData({...formData, type: 'entrée'})} className={`py-3 rounded-xl text-xs font-black transition-all ${formData.type === 'entrée' ? 'bg-white text-green-600 shadow-sm' : 'text-slate-400'}`}>ENTRÉE</button>
                  <button type="button" onClick={() => setFormData({...formData, type: 'sortie'})} className={`py-3 rounded-xl text-xs font-black transition-all ${formData.type === 'sortie' ? 'bg-white text-red-600 shadow-sm' : 'text-slate-400'}`}>SORTIE</button>
                </div>
                <button disabled={loading} className="w-full bg-[#54388e] text-white py-5 rounded-2xl font-black text-sm shadow-xl shadow-[#54388e]/30 hover:translate-y-[-2px] active:scale-95 transition-all">
                  {loading ? "Traitement..." : "ENREGISTRER"}
                </button>
              </form>
            </div>

            <div className="lg:col-span-2 space-y-4">
                <div className="flex items-center gap-3 mb-6 px-4">
                    <PieChart className="text-[#54388e]" size={20} />
                    <h4 className="font-black text-slate-800 uppercase text-xs tracking-widest">Historique de {selectedService}</h4>
                </div>
                
                {filteredTransactions.length === 0 ? (
                    <div className="p-24 text-center bg-white rounded-[3rem] border-2 border-dashed border-slate-100">
                        <div className="bg-slate-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Wallet className="text-slate-200" size={32} />
                        </div>
                        <p className="text-slate-400 font-bold text-sm">Aucune donnée pour ce mois.</p>
                    </div>
                ) : (
                    filteredTransactions.map((t) => (
                        <div key={t.id} className="flex items-center justify-between p-6 bg-white rounded-3xl border border-slate-100 group hover:shadow-xl hover:border-[#54388e]/20 transition-all">
                           <div className="flex items-center gap-5">
                               <div className={`p-4 rounded-2xl shadow-sm ${t.type === 'entrée' ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}>
                                   {t.type === 'entrée' ? <TrendingUp size={20} /> : <TrendingDown size={20} />}
                               </div>
                               <div>
                                   <p className="text-sm font-black text-slate-800">{t.libelle}</p>
                                   <div className="flex items-center gap-2 mt-1">
                                       <span className="text-[10px] font-bold text-slate-300 uppercase tracking-tighter">
                                           {format(new Date(t.date), 'dd MMM yyyy', { locale: fr })}
                                       </span>
                                       <span className="w-1 h-1 bg-slate-200 rounded-full"></span>
                                       <span className="text-[10px] font-bold text-slate-300 uppercase">
                                           {format(new Date(t.date), 'HH:mm')}
                                       </span>
                                   </div>
                               </div>
                           </div>
                           <div className="flex items-center gap-6">
                               <span className={`font-black text-lg tracking-tighter ${t.type === 'entrée' ? 'text-green-600' : 'text-red-600'}`}>
                                   {t.type === 'entrée' ? '+' : '-'} {t.montant.toLocaleString()}
                               </span>
                               <button onClick={async () => { if(confirm("Supprimer cette opération ?")) await deleteDoc(doc(db, "transactions", t.id)) }} className="p-2 text-slate-200 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all">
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