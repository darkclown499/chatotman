import React from 'react';
import { Hash, Users, Shield, MessageCircle, Star } from 'lucide-react';
import { Room } from '../types';

interface RoomsListProps {
  onSelectRoom: (roomId: string) => void;
}

const RoomsList: React.FC<RoomsListProps> = ({ onSelectRoom }) => {
  const rooms: Room[] = [
    { id: 'general', name: 'الدردشة العامة', description: 'المكان الرئيسي للجميع', icon: 'Hash' },
    { id: 'syria', name: 'رواق السوريين', description: 'دردشة لأهلنا في سوريا', icon: 'Shield' },
    { id: 'palestine', name: 'صوت فلسطين', description: 'القدس تجمعنا', icon: 'Star' },
    { id: 'egypt', name: 'قهوة المصريين', description: 'مصر الدنيا كلها', icon: 'Users' },
    { id: 'maghreb', name: 'بوابة المغرب العربي', description: 'المغرب، تونس، الجزائر، ليبيا', icon: 'MessageCircle' },
    { id: 'gulf', name: 'مجلس الخليج', description: 'حياكم الله يا أهل الخليج', icon: 'Hash' },
  ];

  const IconMap: Record<string, any> = {
    Hash, Users, Shield, MessageCircle, Star
  };

  return (
    <div className="flex flex-col h-full bg-[#f9f9f9] overflow-y-auto custom-scrollbar p-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-4xl mx-auto w-full">
        {rooms.map((room) => {
          const Icon = IconMap[room.icon || 'Hash'];
          
          return (
            <button
              key={room.id}
              onClick={() => onSelectRoom(room.id)}
              className="bg-white p-4 rounded-xl border-2 border-gray-100 flex items-center gap-4 hover:border-green-500 hover:shadow-xl transition-all text-right group shadow-sm active:scale-95"
            >
              <div className="w-14 h-14 rounded bg-[#333333] flex items-center justify-center text-white group-hover:bg-green-600 transition-colors shrink-0 shadow-lg border border-white/10">
                <Icon size={28} />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-black text-gray-900 group-hover:text-green-600 transition-colors uppercase tracking-tight text-lg italic">
                  {room.name}
                </h3>
                <p className="text-[11px] text-gray-500 font-bold opacity-70 underline decoration-green-500/30">{room.description}</p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default RoomsList;
