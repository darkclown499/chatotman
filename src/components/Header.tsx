import React from 'react';
import { Volume2, Mic, Lock } from 'lucide-react';
import { useFirebase } from '../lib/FirebaseContext';

interface HeaderProps {
  currentRoomId: string;
}

const Header: React.FC<HeaderProps> = ({ currentRoomId }) => {
  const { signOut } = useFirebase();

  const handleLogout = async () => {
    if (window.confirm('هل تريد تسجيل الخروج؟')) {
      await signOut();
    }
  };

  return (
    <div className="flex flex-col bg-[#444444] border-b border-black shrink-0 shadow-lg z-20 overflow-hidden" dir="ltr">
      {/* Top Bar with Classic Layout */}
      <div className="h-14 flex items-center px-1.5 gap-1.5">
        {/* Left Section: Speaker and Local Mics (Actually Right in LTR view, but we want it Left in final output) */}
        <div className="flex items-center gap-1">
          <div className="w-12 h-12 bg-[#44bd32] rounded flex items-center justify-center border border-black shadow-[inset_0_1px_0_rgba(255,255,255,0.4)] hover:shadow-inner cursor-pointer shrink-0">
            <Volume2 size={28} className="text-black drop-shadow-sm" />
          </div>
          
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="w-12 h-12 bg-black rounded flex items-center justify-center border border-[#f1c40f]/40 relative group cursor-pointer overflow-hidden shadow-2xl shrink-0">
               <div className="absolute inset-0 bg-gradient-to-t from-yellow-900/40 to-transparent"></div>
               <Mic size={24} className="text-[#f1c40f] drop-shadow-[0_0_3px_rgba(0,0,0,1)] z-10" />
            </div>
          ))}

          <div className="w-12 h-12 bg-[#444] rounded flex items-center justify-center border border-black shadow-md hover:bg-black/20 cursor-pointer shrink-0 ml-1">
             <Lock size={22} className="text-[#f1c40f]" />
          </div>
        </div>

        {/* Dynamic Spacer */}
        <div className="flex-1"></div>

        {/* Right Section: Settings/Exit (Far Right) */}
        <div className="flex items-center">
          <button 
            onClick={handleLogout}
            className="w-12 h-12 flex items-center justify-center text-gray-400 hover:text-white transition-colors"
          >
            <Settings size={22} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default Header;
