import React from 'react';
import { Flame, Dumbbell, UtensilsCrossed, TrendingUp } from 'lucide-react';

export type TabId = 'today' | 'train' | 'food' | 'progress';

interface NavigationProps {
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
}

export const Navigation: React.FC<NavigationProps> = ({ activeTab, onSelectTab }) => {
  const tabs = [
    {
      id: 'today' as TabId,
      label: 'Today',
      icon: Flame,
      activeColor: 'text-teal-600',
      badgeColor: 'bg-teal-600',
    },
    {
      id: 'train' as TabId,
      label: 'Train',
      icon: Dumbbell,
      activeColor: 'text-rose-600',
      badgeColor: 'bg-rose-600',
    },
    {
      id: 'food' as TabId,
      label: 'Food',
      icon: UtensilsCrossed,
      activeColor: 'text-teal-600',
      badgeColor: 'bg-teal-600',
    },
    {
      id: 'progress' as TabId,
      label: 'Progress',
      icon: TrendingUp,
      activeColor: 'text-amber-600',
      badgeColor: 'bg-amber-600',
    },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 shadow-[0_-2px_8px_rgba(0,0,0,0.03)] pb-safe">
      <div className="max-w-[480px] mx-auto grid grid-cols-4 h-16 items-center px-2">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              onClick={() => onSelectTab(tab.id)}
              className="flex flex-col items-center justify-center h-full min-h-[44px] min-w-[44px] py-1 transition-colors relative group"
            >
              <div className="relative">
                <Icon
                  size={20}
                  className={`transition-transform duration-200 ${
                    isActive ? `${tab.activeColor} scale-110` : 'text-slate-400 group-hover:text-slate-700'
                  }`}
                />
                {isActive && (
                  <span
                    className={`absolute -bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full ${tab.badgeColor}`}
                  />
                )}
              </div>
              <span
                className={`text-[11px] font-semibold tracking-tight mt-1 transition-colors ${
                  isActive ? 'text-slate-900 font-bold' : 'text-slate-500 group-hover:text-slate-800'
                }`}
              >
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
