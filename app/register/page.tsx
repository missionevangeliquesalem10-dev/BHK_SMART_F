// app/register/page.tsx
'use client';

import { useState } from 'react';
import { auth, db } from '@/lib/firebase';
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { doc, setDoc, collection, getDocs, limit, query } from 'firebase/firestore';
import { useRouter } from 'next/navigation';
import { UserPlus, Mail, Lock, Loader2, Shield, User, ChevronDown, Briefcase } from 'lucide-react';

export default function RegisterPage() {
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [password, setPassword] = useState('');
  const [selectedRole, setSelectedRole] = useState('secretaire'); // Rôle par défaut
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();

  // Liste des rôles disponibles
  const rolesOptions = [
    { value: 'admin', label: 'Administrateur' },
    { value: 'informaticien', label: 'Informaticien' },
    { value: 'secretaire', label: 'Secrétaire' },
    { value: 'caissiere', label: 'Caissière / Comptable' },
  ];

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // 1. Vérification si la base est vide
      const usersRef = collection(db, "users");
      const snapshot = await getDocs(query(usersRef, limit(1)));
      const isFirstUser = snapshot.empty;

      // 2. Création Auth
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      await updateProfile(user, { displayName: fullName });

      // 3. Logique de rôle : 
      // Si c'est le 1er, il est TOUJOURS admin. 
      // Sinon, on prend le rôle choisi mais le statut reste "en_attente"
      const finalRole = isFirstUser ? "admin" : selectedRole;

      await setDoc(doc(db, "users", user.uid), {
        uid: user.uid,
        email: user.email,
        nom: fullName,
        role: finalRole,
        status: isFirstUser ? "actif" : "en_attente",
        createdAt: new Date().toISOString(),
      });

      if (isFirstUser) {
        alert("Félicitations Admin ! Votre compte est actif.");
      } else {
        alert(`Demande envoyée pour le poste : ${finalRole}. En attente de validation.`);
      }

      router.push('/');
    } catch (err: any) {
      setError(err.message || "Erreur d'inscription");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-[3rem] p-10 shadow-xl border border-slate-100">
        <div className="text-center mb-10">
          <div className="w-20 h-20 bg-[#54388e] rounded-[2rem] flex items-center justify-center text-white mx-auto mb-4 shadow-lg">
            <UserPlus size={32} />
          </div>
          <h1 className="text-2xl font-black text-slate-800 italic">BOLOU-HK</h1>
          <p className="text-slate-400 text-sm font-medium italic">Création de compte employé</p>
        </div>

        <form onSubmit={handleRegister} className="space-y-4">
          
          <div className="relative">
            <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
            <input 
              type="text" required placeholder="Nom complet"
              className="w-full pl-12 p-4 bg-slate-50 rounded-2xl border border-slate-100 outline-none focus:border-[#54388e] text-sm"
              onChange={(e) => setFullName(e.target.value)}
            />
          </div>

          <div className="relative">
            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
            <input 
              type="email" required placeholder="Email professionnel"
              className="w-full pl-12 p-4 bg-slate-50 rounded-2xl border border-slate-100 outline-none focus:border-[#54388e] text-sm"
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          {/* MENU DÉROULANT DES RÔLES */}
          <div className="relative">
            <Briefcase className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
            <select 
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value)}
              className="w-full pl-12 p-4 bg-slate-50 rounded-2xl border border-slate-100 outline-none focus:border-[#54388e] text-sm appearance-none cursor-pointer"
            >
              {rolesOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300 pointer-events-none" size={18} />
          </div>

          <div className="relative">
            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
            <input 
              type="password" required placeholder="Mot de passe"
              className="w-full pl-12 p-4 bg-slate-50 rounded-2xl border border-slate-100 outline-none focus:border-[#54388e] text-sm"
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          
          {error && <div className="p-3 bg-red-50 text-red-500 text-[10px] font-bold rounded-xl text-center">{error}</div>}

          <button disabled={loading} className="w-full bg-[#54388e] text-white py-4 rounded-2xl font-bold shadow-lg flex items-center justify-center gap-2 hover:bg-[#432c72] transition-all">
            {loading ? <Loader2 className="animate-spin" /> : <><Shield size={18} /> S'enregistrer</>}
          </button>
        </form>

        <p className="text-center mt-8 text-[11px] text-slate-400 font-medium">
          Déjà inscrit ? <button onClick={() => router.push('/login')} className="text-[#54388e] font-black hover:underline uppercase">Connexion</button>
        </p>
      </div>
    </div>
  );
}