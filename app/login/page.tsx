// app/login/page.tsx
'use client';

import { useState } from 'react';
import { auth } from '@/lib/firebase';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { useRouter } from 'next/navigation';
import { Lock, Mail, Loader2, Eye, EyeOff, ArrowRight } from 'lucide-react'; // Ajout des icônes œil
import Link from 'next/link';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false); // État pour l'œil
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await signInWithEmailAndPassword(auth, email, password);
      router.push('/');
    } catch (err) {
      setError("Identifiants incorrects ou compte inexistant");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-[3rem] p-10 shadow-xl border border-slate-100">
        
        {/* Header */}
        <div className="text-center mb-10">
          <div className="w-20 h-20 bg-[#54388e] rounded-[2rem] flex items-center justify-center text-white mx-auto mb-4 shadow-lg">
            <Lock size={32} />
          </div>
          <h1 className="text-2xl font-black text-slate-800 italic">BOLOU-HK Admin</h1>
          <p className="text-slate-400 text-sm font-medium">Connectez-vous à votre espace</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          
          {/* Champ Email */}
          <div className="relative">
            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
            <input 
              type="email" required placeholder="Email professionnel"
              className="w-full pl-12 p-4 bg-slate-50 rounded-2xl border border-slate-100 outline-none focus:border-[#54388e] text-sm"
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          {/* Champ Mot de passe avec Œil */}
          <div className="relative">
            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
            <input 
              type={showPassword ? "text" : "password"} 
              required 
              placeholder="Mot de passe"
              className="w-full pl-12 pr-12 p-4 bg-slate-50 rounded-2xl border border-slate-100 outline-none focus:border-[#54388e] text-sm"
              onChange={(e) => setPassword(e.target.value)}
            />
            {/* Bouton Toggle Mot de passe */}
            <button 
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#54388e] transition-colors"
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          {error && (
            <div className="bg-red-50 text-red-500 text-[10px] font-bold p-3 rounded-xl border border-red-100 text-center">
              {error}
            </div>
          )}

          <button 
            disabled={loading} 
            className="w-full bg-[#54388e] text-white py-4 rounded-2xl font-bold shadow-lg flex items-center justify-center gap-2 hover:bg-[#432c72] transition-all disabled:opacity-50"
          >
            {loading ? <Loader2 className="animate-spin" /> : "Accéder au Dashboard"}
          </button>
        </form>

        {/* Lien vers Register */}
        <div className="mt-8 pt-6 border-t border-slate-50 text-center">
          <p className="text-slate-400 text-xs font-medium">
            Pas encore de compte ?
          </p>
          <Link 
            href="/register" 
            className="mt-2 inline-flex items-center gap-2 text-[#54388e] font-black text-sm hover:underline group"
          >
            Créer un accès professionnel
            <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

      </div>
    </div>
  );
}