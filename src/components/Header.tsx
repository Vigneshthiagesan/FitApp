import React from 'react';
import { Settings2, RotateCcw } from 'lucide-react';
import { GOAL_CONFIG } from '../utils/calculations';
import { UserProfile } from '../types';

interface HeaderProps {
  profile: UserProfile;
  onOpenProfile: () => void;
  onResetData: () => void;
}

export const Header: React.FC<HeaderProps> = ({ profile, onOpenProfile, onResetData }) => {
  const goalInfo = GOAL_CONFIG[profile.goal];

  return (
    <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-200 px-4 py-3 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
      <div className="max-w-[480px] mx-auto flex items-center justify-between">
        {/* Brand & Active Goal */}
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#EF4444] to-[#F59E0B] flex items-center justify-center font-black text-white text-base tracking-tighter shadow-sm">
            FM
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold tracking-tight text-slate-900 text-lg leading-tight uppercase font-sans">
                ForgeMacro
              </span>
              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700 bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded">
                {goalInfo.label.split(' ')[0]}
              </span>
            </div>
            <p className="text-[11px] text-slate-500 font-medium leading-none mt-0.5">
              {profile.weightKg} kg · {profile.goalCalories} kcal goal
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1">
          <button
            onClick={() => {
              if (window.confirm('Reset app data to default sample history?')) {
                onResetData();
              }
            }}
            title="Reset to starter sample data"
            className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
          >
            <RotateCcw size={17} />
          </button>
          <button
            onClick={onOpenProfile}
            title="Calibrate Goals & Profile"
            className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
          >
            <Settings2 size={18} />
          </button>
        </div>
      </div>
    </header>
  );
};
