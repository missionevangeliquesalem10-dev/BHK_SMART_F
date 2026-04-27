// components/dashboard/MiniCalendar.tsx
'use client';

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import clsx from "clsx";
import { 
  format, 
  startOfMonth, 
  endOfMonth, 
  startOfWeek, 
  endOfWeek, 
  eachDayOfInterval, 
  isSameMonth, 
  isSameDay,
  addMonths,
  subMonths
} from "date-fns";
import { fr } from "date-fns/locale";

interface MiniCalendarProps {
  presences?: any[];
}

export default function MiniCalendar({ presences = [] }: MiniCalendarProps) {
  // État pour savoir quel mois on affiche actuellement
  const [currentMonth, setCurrentMonth] = useState(new Date());
  
  const today = new Date();
  const daysHeader = ["Dim", "Lun", "Mar", "Mer", "Jeu", "Ven", "Sam"];

  // Fonctions de navigation
  const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));
  const prevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));
  const goToToday = () => setCurrentMonth(new Date());

  // Calcul de la grille du calendrier pour le mois sélectionné
  const startMonth = startOfMonth(currentMonth);
  const endMonth = endOfMonth(currentMonth);
  const calendarStart = startOfWeek(startMonth);
  const calendarEnd = endOfWeek(endMonth);

  const calendarDays = eachDayOfInterval({
    start: calendarStart,
    end: calendarEnd,
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h3 className="text-lg font-bold text-slate-800 capitalize">
            {format(currentMonth, 'MMMM yyyy', { locale: fr })}
          </h3>
          <button 
            onClick={goToToday}
            className="text-[10px] font-bold text-[#54388e] uppercase hover:underline"
          >
            Aujourd'hui
          </button>
        </div>
        
        <div className="flex items-center gap-2">
            <button 
              onClick={prevMonth}
              className="p-2 rounded-xl border border-slate-100 hover:bg-slate-50 text-slate-500 transition-colors"
            >
              <ChevronLeft size={18} />
            </button>
            <button 
              onClick={nextMonth}
              className="p-2 rounded-xl border border-slate-100 hover:bg-slate-50 text-slate-500 transition-colors"
            >
              <ChevronRight size={18} />
            </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center">
        {daysHeader.map(day => (
          <div key={day} className="text-xs font-semibold text-slate-400 py-2">{day}</div>
        ))}
        
        {calendarDays.map((day, index) => {
          const dateId = format(day, 'yyyy-MM-dd');
          const isSelectedMonth = isSameMonth(day, currentMonth);
          const isToday = isSameDay(day, today);
          
          // Détection des présences réelles dans Firebase
          const hasPresence = presences.some(p => p.date === dateId && p.isPresent === true);

          return (
            <div 
              key={index} 
              className={clsx(
                "relative py-3 rounded-xl text-sm font-medium transition-all group",
                {
                  "text-slate-300": !isSelectedMonth,
                  "text-slate-800": isSelectedMonth && !isToday,
                  "bg-[#54388e] text-white font-bold shadow-lg scale-105 z-10": isToday,
                  "hover:bg-slate-50 cursor-pointer": isSelectedMonth && !isToday
                }
              )}
            >
              {format(day, 'd')}

              {/* Indicateur de présence */}
              {hasPresence && (
                <div className={clsx(
                  "absolute bottom-1.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full",
                  isToday ? "bg-white" : "bg-green-500 shadow-[0_0_5px_rgba(34,197,94,0.8)]"
                )}></div>
              )}
            </div>
          );
        })}
      </div>

      {/* Légende interactive */}
      <div className="mt-8 pt-6 border-t border-slate-50 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 bg-green-500 rounded-full"></div>
            <span className="text-[10px] font-bold text-slate-400 uppercase">Activité pointée</span>
          </div>
        </div>
        <div className="text-[10px] font-medium text-slate-400">
          Source: BOLOU-HK Cloud
        </div>
      </div>
    </div>
  );
}