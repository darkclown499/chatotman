import React from 'react';
import { ChatMessage, UserProfile, MessageType } from '../types';
import { format } from 'date-fns';
import { ar } from 'date-fns/locale';
import { User, Volume2, ShieldCheck } from 'lucide-react';
import { cn } from '../lib/utils';

interface MessageItemProps {
  message: ChatMessage;
  senderProfile?: UserProfile;
  isOwn: boolean;
}

const MessageItem: React.FC<MessageItemProps> = ({ message, senderProfile, isOwn }) => {
  const time = message.createdAt?.toDate ? format(message.createdAt.toDate(), 'HH:mm', { locale: ar }) : '--:--';

  return (
    <div className={cn(
      "flex p-1 border-b border-gray-100 items-start gap-1.5 hover:bg-black/5 transition-colors group relative",
      isOwn ? "bg-white" : "bg-blue-50/30"
    )}>
      {/* Avatar column */}
      <div className="shrink-0 pt-0.5">
        {senderProfile?.avatarUrl ? (
          <img src={senderProfile.avatarUrl} alt="" className="w-8 h-8 rounded-sm object-cover border border-black/20 shadow-sm" />
        ) : (
          <div className="w-8 h-8 rounded-sm bg-black flex items-center justify-center border border-black/20 shadow-sm">
            <User size={16} className="text-gray-400" />
          </div>
        )}
      </div>

      {/* Content column */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5 leading-none mb-0.5">
          <span 
            className="text-[11px] font-bold cursor-pointer hover:underline"
            style={{ color: senderProfile?.nameColor || '#333' }}
          >
            {senderProfile?.displayName || 'User'}
          </span>
          <span className="text-[9px] text-gray-400 font-mono ml-auto">{time}</span>
        </div>

        <div className="flex flex-wrap items-center gap-1">
          <div className="flex items-center gap-0.5 shrink-0">
             <span className="bg-[#3b3b3b] text-white text-[9px] px-1 py-0.5 rounded-sm border border-black/30 font-bold">
               [RØØM]
             </span>
             <span className="bg-[#3b3b3b] text-white text-[9px] px-1 py-0.5 rounded-sm border border-black/30 font-bold">
               [خدمات زوار]
             </span>
          </div>
          
          <div 
            className="text-[12px] font-medium break-words leading-tight"
            style={{ 
              color: senderProfile?.fontColor || '#000',
            }}
          >
            {message.text}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MessageItem;
