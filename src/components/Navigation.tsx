import React from 'react';
import { MessageCircle, User, Image as ImageIcon, Settings, LayoutGrid, ArrowLeftToLine } from 'lucide-react';
import { Tab } from '../types';
import { cn } from '../lib/utils';

interface NavigationProps {
  activeTab: Tab;
  setActiveTab: (tab: Tab) => void;
  onlineCount: number;
}

const Navigation: React.FC<NavigationProps> = ({ activeTab, setActiveTab, onlineCount }) => {
  const tabs = [
    { id: Tab.CHAT, icon: MessageCircle, label: 'خاص' },
    { id: Tab.ROOMS, icon: LayoutGrid, label: 'الغرف' },
    { id: Tab.WALL, icon: ImageIcon, label: 'الحائط' },
    { id: Tab.SETTINGS, icon: Settings, label: 'الضبط' },
  ];

  return (
    <nav className="bg-[#444444] border-t border-black flex items-center h-14 z-20 shrink-0 shadow-[0_-4px_15px_rgba(0,0,0,0.5)] overflow-hidden">
       {/* User Count / Members List Access */}
       <div className="flex items-center justify-center h-full px-4 border-l border-black bg-[#333333] gap-2 min-w-[80px] shadow-[inset_-2px_0_10px_rgba(0,0,0,0.3)]">
        <User size={20} className="text-[#f1c40f] drop-shadow-md" />
        <span className="text-[16px] font-black text-white drop-shadow-lg">{onlineCount}</span>
      </div>

      {/* Main Tabs */}
      <div className="flex items-center h-full flex-1">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "flex items-center justify-center flex-1 h-full transition-all border-l border-black/50 gap-2 px-1 py-1",
                isActive 
                  ? "bg-gradient-to-b from-[#57606f] to-[#2d3436] text-white shadow-inner" 
                  : "bg-transparent text-[#cccccc] hover:bg-black/10"
              )}
            >
              <Icon size={18} className={cn("transition-colors", isActive ? "text-[#f1c40f]" : "text-gray-500")} />
              <span className="text-[14px] font-black whitespace-nowrap drop-shadow-sm">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Collapse/Expand Toggle (Far Left) */}
      <button className="w-12 h-full flex items-center justify-center border-l border-black group">
         <ArrowLeftToLine size={20} className="text-white/60 group-hover:text-white transition-all transform rotate-180" />
      </button>
    </nav>
  );
};

export default Navigation;
