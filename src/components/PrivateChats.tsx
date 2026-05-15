import React from 'react';
import { MessageSquareOff } from 'lucide-react';

const PrivateChats: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center h-full bg-[#f0f2f5] text-gray-400 p-8 space-y-4 text-center">
      <div className="w-24 h-24 bg-gray-200 rounded-full flex items-center justify-center opacity-50">
        <MessageSquareOff size={48} />
      </div>
      <div className="space-y-1">
        <h3 className="text-xl font-black text-gray-600">لا يوجد رسائل خاصة بعد</h3>
        <p className="text-sm max-w-xs">ابدأ محادثة من قائمة الأعضاء. استمتع بخصوصية تامة مع أصدقائك.</p>
      </div>
    </div>
  );
};

export default PrivateChats;
