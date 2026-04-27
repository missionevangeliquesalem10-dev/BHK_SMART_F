'use client';

import { useEffect, useState } from 'react';
import { db } from '@/lib/firebase';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';

export default function EmployeeList() {
  const [employees, setEmployees] = useState<any[]>([]);

  useEffect(() => {
    const q = query(collection(db, "employees"), orderBy("dateArrivee", "desc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const empData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setEmployees(empData);
    });
    return () => unsubscribe();
  }, []);

  return (
    <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
      <table className="w-full text-left">
        <thead className="bg-slate-50 border-b border-slate-100">
          <tr>
            <th className="p-4 text-xs font-bold text-slate-500 uppercase">Employé</th>
            <th className="p-4 text-xs font-bold text-slate-500 uppercase">Service</th>
            <th className="p-4 text-xs font-bold text-slate-500 uppercase">Statut</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-50">
          {employees.map((emp) => (
            <tr key={emp.id} className="hover:bg-slate-50 transition-colors">
              <td className="p-4">
                <p className="font-bold text-slate-800 text-sm">{emp.nom}</p>
                <p className="text-xs text-slate-500">{emp.poste}</p>
              </td>
              <td className="p-4">
                <span className="px-3 py-1 bg-blue-50 text-blue-600 rounded-full text-[10px] font-bold uppercase">
                  {emp.service}
                </span>
              </td>
              <td className="p-4">
                <span className="flex items-center gap-2 text-xs text-green-600 font-medium">
                  <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                  {emp.statut}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}