// app/formations/page.tsx
'use client';

import { useState, useEffect } from "react";
import { BookOpen, Clock, Loader2, Plus, GraduationCap, Award, X } from "lucide-react";
import { db } from "@/lib/firebase";
import { collection, onSnapshot, query, orderBy } from "firebase/firestore";
import AddFormationForm from "@/components/AddFormationForm";

export default function FormationsPage() {
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    const q = query(collection(db, "formations"), orderBy("createdAt", "desc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const formationsList = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setCourses(formationsList);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-black text-slate-800 italic">Centre de Formation</h1>
          <p className="text-sm text-slate-500 font-medium">Développement des compétences BOLOU-HK</p>
        </div>
        
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 bg-[#54388e] text-white px-5 py-3 rounded-2xl font-bold text-sm shadow-lg hover:bg-[#432c72] transition-all"
        >
          <Plus size={18} />
          Nouvelle Formation
        </button>
      </div>

      {/* Liste des formations */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 text-slate-400">
          <Loader2 className="animate-spin mb-4" size={40} />
          <p className="font-bold text-sm uppercase tracking-widest">Chargement...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {courses.length > 0 ? (
            courses.map((course) => (
              <div key={course.id} className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm flex gap-6 items-center hover:shadow-md transition-all group">
                <div className="w-16 h-16 rounded-[1.5rem] bg-indigo-50 flex items-center justify-center text-indigo-600">
                  <GraduationCap size={28} />
                </div>
                
                <div className="flex-1">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <span className="text-[10px] font-black text-indigo-500 uppercase tracking-wider">{course.category}</span>
                      <h3 className="font-bold text-slate-800">{course.title}</h3>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase ${
                      course.status === "Terminé" ? "bg-green-100 text-green-600" : "bg-orange-100 text-orange-600"
                    }`}>
                      {course.status}
                    </span>
                  </div>
                  
                  <div className="flex items-center gap-4 text-xs text-slate-400 font-bold uppercase">
                    <div className="flex items-center gap-1.5"><Clock size={14} /> {course.participants} Agents</div>
                    <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div 
                        className={`h-full transition-all duration-1000 ${course.progress >= 100 ? 'bg-green-500' : 'bg-[#54388e]'}`} 
                        style={{ width: `${course.progress}%` }}
                      ></div>
                    </div>
                    <span className="text-[#54388e] w-8 text-right">{course.progress}%</span>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-full bg-slate-50 border-2 border-dashed border-slate-200 rounded-[2rem] p-12 text-center">
              <p className="text-slate-400 font-bold italic">Aucune formation disponible pour le moment.</p>
            </div>
          )}
        </div>
      )}

      {/* Modale d'ajout */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-md" onClick={() => setIsModalOpen(false)}></div>
          <div className="relative w-full max-w-md bg-white rounded-[2.5rem] shadow-2xl p-8">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-black text-slate-800 uppercase tracking-tighter">Nouveau Module</h3>
              <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-slate-100 rounded-full text-slate-400"><X size={20} /></button>
            </div>
            <AddFormationForm onSuccessAction={() => setIsModalOpen(false)} />
          </div>
        </div>
      )}

      {/* Statistiques rapides */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-3xl border border-slate-100 flex items-center gap-4">
            <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl"><BookOpen size={20}/></div>
            <div>
                <p className="text-2xl font-black text-slate-800">{courses.length}</p>
                <p className="text-[10px] font-bold text-slate-400 uppercase">Modules en ligne</p>
            </div>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-slate-100 flex items-center gap-4">
            <div className="p-3 bg-green-50 text-green-600 rounded-xl"><Award size={20}/></div>
            <div>
                <p className="text-2xl font-black text-slate-800">{courses.filter(c => c.status === "Terminé").length}</p>
                <p className="text-[10px] font-bold text-slate-400 uppercase">Certifications délivrées</p>
            </div>
        </div>
      </div>
    </div>
  );
}