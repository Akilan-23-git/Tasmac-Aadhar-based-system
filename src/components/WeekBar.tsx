import React from 'react';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';

interface WeekBarProps {
  history: string[]; // List of dates
}

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export const WeekBar: React.FC<WeekBarProps> = ({ history }) => {
  const today = new Date();
  const currentDayIndex = (today.getDay() + 6) % 7; // Convert 0 (Sun) - 6 (Sat) to 0 (Mon) - 6 (Sun)

  return (
    <div className="flex justify-between items-center w-full max-w-sm gap-2">
      {DAYS.map((day, index) => {
        const isToday = index === currentDayIndex;
        // Mocking behavior: in a real app check if history has this day
        // For demo: if history.length > index, mark as purchased (simplified)
        const hasPurchase = history.length > (6 - index); 

        return (
          <div key={day} className="flex flex-col items-center gap-2 group relative">
            <div 
              className={cn(
                "w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300",
                hasPurchase ? "bg-primary text-white" : "bg-bg-surface-2 border border-border",
                isToday && "ring-2 ring-gold ring-offset-2 ring-offset-bg-surface"
              )}
            >
              {hasPurchase && <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="w-2 h-2 rounded-full bg-white" />}
            </div>
            <span className={cn("text-[10px] font-medium uppercase text-text-muted", isToday && "text-gold font-bold")}>
              {day}
            </span>
            
            {/* Tooltip */}
            {hasPurchase && (
              <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-bg-surface-2 text-text-primary text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap shadow-sm border border-border z-10">
                Purchase made: {history[0]}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
