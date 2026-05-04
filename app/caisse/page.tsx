'use client';

import { useState, useEffect } from "react";
import { db } from "@/lib/firebase";
import { 
  collection, 
  doc, 
  writeBatch, 
  serverTimestamp, 
  increment 
} from "firebase/firestore";
import { ShoppingCart, Printer, Plus, Trash2, Phone, User as UserIcon } from "lucide-react";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { format } from "date-fns";
import { useAuth } from "@/context/AuthContext";

const SERVICES_LIST = [
  "Agence de voyages", "Assurance", "Import-export", "Service traiteur", "Services digital", "Formation", "Bolou-hk"
];

const AGENCE_PHONE = "+225 0711 81 10 25";

export default function CaissePage() {
  const { user, loading: authLoading } = useAuth();
  const [loading, setLoading] = useState(false);
  const [base64Logo, setBase64Logo] = useState("");
  const [lignes, setLignes] = useState([{ id: Date.now(), service: SERVICES_LIST[0], produit: '', montant: 0 }]);
  const [client, setClient] = useState('');
  const [montantRecu, setMontantRecu] = useState(0);

  const nomAgent = user?.displayName || user?.email?.split('@')[0] || "Agent BHK";

  useEffect(() => {
    const fetchLogo = async () => {
      try {
        const response = await fetch('/logo.png');
        const blob = await response.blob();
        const reader = new FileReader();
        reader.onloadend = () => setBase64Logo(reader.result as string);
        reader.readAsDataURL(blob);
      } catch (e) { console.error("Logo error:", e); }
    };
    fetchLogo();
  }, []);

  const totalGlobal = lignes.reduce((acc, curr) => acc + Number(curr.montant), 0);
  const resteAPayer = totalGlobal - montantRecu;
  const monnaieARendre = montantRecu > totalGlobal ? montantRecu - totalGlobal : 0;

  const formatPur = (num: number) => Math.floor(num).toString();

  const ajouterLigne = () => {
    setLignes([...lignes, { id: Date.now(), service: SERVICES_LIST[0], produit: '', montant: 0 }]);
  };

  const supprimerLigne = (id: number) => {
    if (lignes.length > 1) setLignes(lignes.filter(l => l.id !== id));
  };

  const updateLigne = (id: number, field: string, value: any) => {
    setLignes(lignes.map(l => l.id === id ? { ...l, [field]: value } : l));
  };

  const drawReceipt = (docPdf: jsPDF, yOffset: number, idRecu: string) => {
    if (base64Logo) {
      docPdf.addImage(base64Logo, 'PNG', 15, yOffset + 10, 30, 0); 
    }

    docPdf.setFontSize(8);
    docPdf.setTextColor(100);
    docPdf.setFont("helvetica", "bold");
    docPdf.text("BHK SMART SERVICES", 195, yOffset + 15, { align: "right" });
    docPdf.setFont("helvetica", "normal");
    docPdf.text(`Tél: ${AGENCE_PHONE}`, 195, yOffset + 20, { align: "right" });
    docPdf.text(`Émis par: ${nomAgent.toUpperCase()}`, 195, yOffset + 25, { align: "right" });

    docPdf.setFontSize(16);
    docPdf.setTextColor(84, 56, 142);
    docPdf.text("REÇU DE PAIEMENT", 105, yOffset + 40, { align: "center" });
    
    docPdf.setFontSize(9);
    docPdf.setTextColor(100);
    docPdf.text(`N° REF: ${idRecu}`, 105, yOffset + 47, { align: "center" });
    docPdf.text(`Date: ${format(new Date(), 'dd/MM/yyyy HH:mm')}`, 105, yOffset + 52, { align: "center" });

    docPdf.setTextColor(0);
    docPdf.setFont("helvetica", "bold");
    docPdf.text("DESTINATAIRE :", 20, yOffset + 65);
    docPdf.setFont("helvetica", "normal");
    docPdf.text(`${client.toUpperCase()}`, 55, yOffset + 65);

    autoTable(docPdf, {
      startY: yOffset + 75,
      head: [['Service', 'Description', 'Montant (FCFA)']],
      body: lignes.map(l => [l.service, l.produit, formatPur(Number(l.montant))]),
      theme: 'grid',
      headStyles: { fillColor: [84, 56, 142], halign: 'center' },
      columnStyles: { 2: { halign: 'right' } },
      styles: { fontSize: 9 }
    });

    const finalY = (docPdf as any).lastAutoTable.finalY + 10;
    
    docPdf.setFontSize(10);
    docPdf.setFont("helvetica", "bold");
    docPdf.text(`TOTAL FACTURÉ:`, 130, finalY);
    docPdf.text(`${formatPur(totalGlobal)} FCFA`, 195, finalY, { align: "right" });

    docPdf.setFont("helvetica", "normal");
    docPdf.text(`MONTANT REÇU:`, 130, finalY + 7);
    docPdf.text(`${formatPur(montantRecu)} FCFA`, 195, finalY + 7, { align: "right" });

    if (resteAPayer > 0) {
      docPdf.setTextColor(200, 0, 0);
      docPdf.setFont("helvetica", "bold");
      docPdf.text(`RESTE À PAYER:`, 130, finalY + 14);
      docPdf.text(`${formatPur(resteAPayer)} FCFA`, 195, finalY + 14, { align: "right" });
    } else {
      docPdf.setTextColor(0, 128, 0);
      docPdf.setFont("helvetica", "bold");
      docPdf.text(`MONNAIE RENDUE:`, 130, finalY + 14);
      docPdf.text(`${formatPur(monnaieARendre)} FCFA`, 195, finalY + 14, { align: "right" });
    }

    docPdf.setTextColor(150);
    docPdf.setFontSize(7);
    docPdf.text("Signature & Cachet", 160, finalY + 30);

    docPdf.setDrawColor(200);
    docPdf.setLineDashPattern([2, 2], 0);
    docPdf.line(0, yOffset + 148, 210, yOffset + 148);
  };

  const handleValidation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (totalGlobal <= 0 || !client) return alert("Veuillez remplir les informations.");
    if (!user) return alert("Veuillez vous connecter.");
    
    setLoading(true);
    const batch = writeBatch(db);
    const transCollectionRef = collection(db, "transactions");
    
    // ID de groupe pour lier toutes les lignes d'un même reçu
    const idRecu = Math.random().toString(36).substring(2, 9).toUpperCase();

    try {
      // Pour chaque ligne, on crée une entrée "intelligente" dans Firestore
      lignes.forEach((ligne) => {
        const newDocRef = doc(transCollectionRef);
        
        batch.set(newDocRef, {
          client: client.trim().toUpperCase(),
          service: ligne.service,
          libelle: ligne.produit || `Prestation ${ligne.service}`,
          montant: Number(ligne.montant),
          type: "entrée",
          agent: nomAgent,
          agentId: user.uid,
          idRecu: idRecu, // Permet de retrouver toutes les lignes d'un même reçu
          date: new Date().toISOString(),
          createdAt: serverTimestamp()
        });

        // Mise à jour automatique des statistiques par service
        const statRef = doc(db, "stats_services", ligne.service);
        batch.set(statRef, {
          totalGlobal: increment(Number(ligne.montant)),
          nombreTransactions: increment(1),
          lastUpdate: serverTimestamp()
        }, { merge: true });
      });

      await batch.commit();

      // Génération PDF
      const docPdf = new jsPDF();
      drawReceipt(docPdf, 0, idRecu); 
      drawReceipt(docPdf, 148, idRecu); 
      docPdf.save(`RECU_${idRecu}_${client.replace(/\s+/g, '_')}.pdf`);
      
      // Reset
      setLignes([{ id: Date.now(), service: SERVICES_LIST[0], produit: '', montant: 0 }]);
      setClient('');
      setMontantRecu(0);
      alert(`Transaction ${idRecu} validée avec succès !`);

    } catch (error: any) { 
      alert("Erreur lors de l'enregistrement : " + error.message);
    } finally { 
      setLoading(false); 
    }
  };

  if (authLoading) return <div className="h-screen flex items-center justify-center font-bold">Chargement...</div>;

  return (
    <div className="max-w-7xl mx-auto p-4 space-y-6 bg-slate-50 min-h-screen">
      {/* HEADER */}
      <div className="flex justify-between items-center bg-white p-6 rounded-3xl shadow-sm">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-[#54388e] text-white rounded-2xl shadow-lg">
            <ShoppingCart size={28} />
          </div>
          <div>
            <h1 className="text-2xl font-black text-slate-800 tracking-tight">Terminal de Caisse</h1>
            <p className="text-xs text-slate-400 font-bold uppercase">BHK Services Commercial</p>
          </div>
        </div>
        <div className="flex items-center gap-4 px-4 border-l-2 border-slate-100">
          <div className="bg-slate-100 p-2 rounded-full text-[#54388e]">
            <UserIcon size={20} />
          </div>
          <div className="text-right">
            <p className="text-[10px] font-black text-slate-400 uppercase">Session active</p>
            <p className="font-bold text-[#54388e]">{nomAgent}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          {/* CLIENT & LIGNES */}
          <div className="bg-white p-8 rounded-[2.5rem] shadow-xl border border-slate-100">
            <div className="mb-8">
              <label className="text-xs font-black uppercase text-slate-500 mb-2 block">Identité du Client</label>
              <input 
                type="text" className="input-field py-4 text-lg" value={client}
                onChange={e => setClient(e.target.value)} placeholder="Nom du client"
              />
            </div>

            <div className="space-y-4">
              <div className="flex justify-between items-center px-2">
                <h3 className="font-black text-slate-700 text-xs uppercase tracking-wider">Prestations</h3>
                <button onClick={ajouterLigne} className="bg-[#54388e] text-white px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 hover:scale-105 transition-transform">
                  <Plus size={16} /> Ajouter une ligne
                </button>
              </div>

              {lignes.map((ligne) => (
                <div key={ligne.id} className="grid grid-cols-12 gap-3 items-center bg-slate-50 p-4 rounded-2xl border border-slate-200">
                  <div className="col-span-4">
                    <select 
                      className="input-field text-sm" value={ligne.service}
                      onChange={e => updateLigne(ligne.id, 'service', e.target.value)}
                    >
                      {SERVICES_LIST.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                  <div className="col-span-4">
                    <input 
                      type="text" className="input-field text-sm" placeholder="Description"
                      value={ligne.produit} onChange={e => updateLigne(ligne.id, 'produit', e.target.value)}
                    />
                  </div>
                  <div className="col-span-3">
                    <input 
                      type="number" className="input-field text-sm font-bold" placeholder="Montant"
                      value={ligne.montant || ''} onChange={e => updateLigne(ligne.id, 'montant', Number(e.target.value))}
                    />
                  </div>
                  <div className="col-span-1 flex justify-center">
                    <button onClick={() => supprimerLigne(ligne.id)} className="text-red-400 hover:text-red-600">
                      <Trash2 size={20} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white p-8 rounded-[2.5rem] shadow-xl border border-slate-100 flex flex-col md:flex-row gap-6 items-center justify-between">
            <div className="w-full md:w-1/2">
              <label className="text-xs font-black uppercase text-green-600 mb-2 block">Versement (Acompte)</label>
              <input 
                type="number" className="input-field text-2xl font-black text-green-600 border-green-100 bg-green-50/30" 
                value={montantRecu || ''} onChange={e => setMontantRecu(Number(e.target.value))}
              />
            </div>
            <button 
              onClick={handleValidation} disabled={loading}
              className="w-full md:w-auto px-10 py-5 bg-[#54388e] text-white rounded-2xl font-black text-lg flex items-center justify-center gap-4 hover:bg-slate-800 shadow-lg transition-all"
            >
              <Printer size={24} /> {loading ? "ENCOURS..." : "VALIDER & IMPRIMER"}
            </button>
          </div>
        </div>

        {/* RÉSUMÉ */}
        <div className="space-y-6">
          <div className="bg-slate-900 rounded-[3rem] p-8 text-white shadow-2xl relative overflow-hidden">
            <div className="relative z-10">
              <h2 className="text-xs font-black text-slate-500 uppercase mb-8 tracking-[0.2em]">Caisse</h2>
              <div className="space-y-6">
                <div className="flex justify-between items-end border-b border-white/5 pb-4">
                  <span className="text-slate-400 font-medium">Total Facture</span>
                  <span className="text-2xl font-light">{totalGlobal.toLocaleString()} <small className="text-[10px]">FCFA</small></span>
                </div>
                <div className="flex justify-between items-end border-b border-white/5 pb-4">
                  <span className="text-slate-400 font-medium">Reçu ce jour</span>
                  <span className="text-2xl font-light text-green-400">{montantRecu.toLocaleString()} <small className="text-[10px]">FCFA</small></span>
                </div>
                <div className="pt-4">
                  {resteAPayer > 0 ? (
                    <div className="bg-red-500/10 p-6 rounded-[2rem] border border-red-500/20 text-center">
                      <p className="text-[10px] uppercase font-black text-red-500 mb-1">Reste à payer</p>
                      <p className="text-4xl font-black text-red-500">{resteAPayer.toLocaleString()} F</p>
                    </div>
                  ) : (
                    <div className="bg-green-500/10 p-6 rounded-[2rem] border border-green-500/20 text-center">
                      <p className="text-[10px] uppercase font-black text-green-500 mb-1">Monnaie à rendre</p>
                      <p className="text-4xl font-black text-green-400">{monnaieARendre.toLocaleString()} F</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
            <div className="absolute -bottom-20 -right-20 w-64 h-64 bg-[#54388e]/20 rounded-full blur-[80px]"></div>
          </div>

          <div className="bg-white p-6 rounded-[2rem] border border-slate-200 shadow-sm flex items-center gap-4">
             <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center text-[#54388e]">
               <Phone size={20} />
             </div>
             <div>
               <p className="text-[10px] font-black text-slate-400 uppercase">Assistance</p>
               <p className="font-bold text-slate-700">{AGENCE_PHONE}</p>
             </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        .input-field {
          width: 100%;
          padding: 0.8rem 1.2rem;
          background-color: #fcfdfe;
          border: 2px solid #f1f5f9;
          border-radius: 1rem;
          font-weight: 700;
          color: #1e293b;
          outline: none;
          transition: all 0.3s ease;
        }
        .input-field:focus {
          border-color: #54388e;
          background-color: white;
          box-shadow: 0 10px 15px -3px rgba(84, 56, 142, 0.1);
        }
      `}</style>
    </div>
  );
}