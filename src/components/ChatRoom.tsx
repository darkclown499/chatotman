import React, { useEffect, useState, useRef } from 'react';
import { collection, query, orderBy, limit, onSnapshot, addDoc, serverTimestamp, doc, getDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useFirebase, handleFirestoreError } from '../lib/FirebaseContext';
import { ChatMessage, OperationType, MessageType, UserProfile } from '../types';
import MessageItem from './MessageItem';
import { Send, Smile, LayoutGrid } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ChatRoomProps {
  roomId: string;
}

const ChatRoom: React.FC<ChatRoomProps> = ({ roomId }) => {
  const { profile } = useFirebase();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [sending, setSending] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [profilesCache, setProfilesCache] = useState<Record<string, UserProfile>>({});

  useEffect(() => {
    const q = query(
      collection(db, 'rooms', roomId, 'messages'),
      orderBy('createdAt', 'desc'),
      limit(50)
    );

    const unsubscribe = onSnapshot(q, async (snapshot) => {
      const messagesData: ChatMessage[] = [];
      const newUids = new Set<string>();

      snapshot.forEach((doc) => {
        const data = doc.data();
        messagesData.push({ ...data, id: doc.id } as ChatMessage);
        if (!profilesCache[data.senderId]) {
          newUids.add(data.senderId);
        }
      });

      // Fetch missing profiles
      if (newUids.size > 0) {
        const newCache = { ...profilesCache };
        await Promise.all(Array.from(newUids).map(async (uid) => {
          try {
            const userDoc = await getDoc(doc(db, 'users', uid));
            if (userDoc.exists()) {
              newCache[uid] = userDoc.data() as UserProfile;
            }
          } catch (e) {
            console.error('Error fetching user profile', uid, e);
          }
        }));
        setProfilesCache(newCache);
      }

      setMessages(messagesData.reverse());
      
      // Auto scroll
      setTimeout(() => {
        if (scrollRef.current) {
          scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
      }, 100);
    }, (err) => handleFirestoreError(err, OperationType.LIST, `rooms/${roomId}/messages`));

    return () => unsubscribe();
  }, [roomId]);

  const inputRef = useRef<HTMLInputElement>(null);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || !profile || sending) return;

    setSending(true);
    const textToSend = inputText.trim();
    setInputText('');
    
    try {
      await addDoc(collection(db, 'rooms', roomId, 'messages'), {
        senderId: profile.id,
        roomId,
        text: textToSend,
        type: MessageType.TEXT,
        createdAt: serverTimestamp(),
      });
      // Focus back to input
      inputRef.current?.focus();
    } catch (err) {
      setInputText(textToSend); // Restore text on error
      handleFirestoreError(err, OperationType.CREATE, `rooms/${roomId}/messages`);
    } finally {
      setSending(false);
    }
  };

  const WelcomeMessages = () => (
    <div className="flex flex-col gap-3 p-1.5 bg-white mb-2">
      <div className="flex gap-2">
        <div className="w-10 h-10 bg-black rounded shadow-sm shrink-0 border border-black overflow-hidden relative">
           <img src="https://via.placeholder.com/40/000000" className="opacity-20 grayscale" alt="" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex justify-between items-center mb-0.5">
             <span className="text-black font-black text-[13px] hover:underline cursor-pointer">das</span>
             <span className="text-gray-400 text-[10px] font-mono">0د</span>
          </div>
          <div className="text-red-600 font-black text-xs mb-1 underline decoration-red-600/30">ترحيب</div>
          <p className="text-black text-[13px] leading-[1.6]">
            أهلاً وسهلاً بضيوفنا الأعزاء تواجدكم في شات ميديا للجوال سيصنع لكم أصدقاء ولو في الخفاء.. كلما نرجوه أن تقضوا معنا أوقات سعيدة وأن نصنع معاً الذكريات جميلة
          </p>
        </div>
      </div>

      <div className="flex gap-2">
        <div className="w-10 h-10 bg-black rounded shadow-sm shrink-0 border border-black"></div>
        <div className="flex-1 min-w-0">
          <div className="flex justify-between items-center">
             <span className="text-black font-black text-[13px]">das</span>
             <span className="text-gray-400 text-[10px] font-mono">0د</span>
          </div>
          <div className="text-red-600 font-black text-xs mb-1 underline">ترحيب</div>
          <p className="text-black text-[13px] leading-[1.6]">
            شاتنا لــــيــس مــجــرد شات ..بــل وطن يــســكــنــه (أشــخــاص رائــعــون )..شــكــراً لــ تــواجــدكــم مــعــنــا 
          </p>
        </div>
      </div>

      <div className="flex gap-2">
        <div className="w-10 h-10 bg-black rounded shadow-sm shrink-0 border border-black"></div>
        <div className="flex-1 min-w-0">
          <div className="flex justify-between items-center">
             <span className="text-black font-black text-[13px]">das</span>
             <span className="text-gray-400 text-[10px] font-mono">0د</span>
          </div>
          <div className="text-red-600 font-black text-xs mb-1 underline">تنبيه</div>
          <p className="text-black text-[13px] leading-[1.6] font-medium">
            يرجى عدم ذكر أسماء مواقع أخرى في الدردشة.. إذا لم تحترم هذا القانون، فسيتم حظرك من الموقع.. نقدر تفهمك وتعاونك
          </p>
        </div>
      </div>

      <div className="flex gap-2">
        <div className="w-10 h-10 bg-black rounded shadow-sm shrink-0 border border-black"></div>
        <div className="flex-1 min-w-0 font-medium">
          <div className="flex justify-between items-center">
             <span className="text-black font-black text-[13px]">das</span>
             <span className="text-gray-400 text-[10px] font-mono">0د</span>
          </div>
          <div className="text-red-600 font-black text-xs mb-1 underline flex items-center gap-1">
             <div className="w-3 h-3 rounded-full border-2 border-red-600"></div>
             تنبيه
             <div className="w-3 h-3 rounded-full border-2 border-red-600"></div>
          </div>
          <p className="text-black text-[13px] font-black">
            ممنوع ترقيه ايعضو الا من صاحب الشات وشكرا لاتعاونكم
          </p>
        </div>
      </div>

       <div className="flex gap-2">
        <div className="w-10 h-10 bg-black rounded shadow-sm shrink-0 border border-black"></div>
        <div className="flex-1 min-w-0 mb-4">
          <div className="flex justify-between items-center">
             <span className="text-gray-400 text-[10px] font-mono">0د</span>
          </div>
          <div className="text-red-600 font-black text-xs mb-1 underline">..</div>
          <p className="text-black/80 text-[12px] italic">
            . لا تَهْتَمْ لِـ تَبْرير كَلِماتِك وَ تَصَرفاتِك دائماً فَـ العَقُول المُسيئة لِلظَن لا تَستوعب النيه الحَسَنه .
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex flex-col h-full bg-white relative overflow-hidden" dir="rtl">
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto custom-scrollbar p-1.5"
      >
        <div className="flex flex-col min-h-full">
           <WelcomeMessages />
           
           <div className="flex flex-col gap-3">
            {messages.map((message) => (
              <div key={message.id} className="flex gap-2 animate-in fade-in slide-in-from-bottom-1 duration-300">
                <div className="w-10 h-10 bg-black rounded shadow-sm shrink-0 border border-black flex items-center justify-center overflow-hidden">
                   {profilesCache[message.senderId]?.avatarUrl ? (
                     <img src={profilesCache[message.senderId].avatarUrl} className="w-full h-full object-cover" alt="" />
                   ) : (
                     <div className="w-full h-full bg-black"></div>
                   )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-center mb-0.5">
                    <span 
                      className="text-black font-black text-[13px] hover:underline cursor-pointer"
                      style={{ color: profilesCache[message.senderId]?.nameColor }}
                    >
                      {message.senderId === profile?.id ? 'أنا' : (profilesCache[message.senderId]?.displayName || 'مستخدم')}
                    </span>
                    <span className="text-gray-400 text-[10px] font-mono">0د</span>
                  </div>
                  <p className="text-black text-[14px] leading-[1.4] break-words whitespace-pre-wrap">
                    {message.text}
                  </p>
                </div>
              </div>
            ))}
           </div>
        </div>
      </div>

      {/* Input area - Classic Chat style */}
      <div className="h-12 bg-[#eee] border-t border-black/20 flex items-center px-1.5 gap-1.5 shrink-0 shadow-[0_-5px_15px_rgba(0,0,0,0.05)]">
        {/* Exit/Logout Button (Far Left) */}
        <button 
           type="button"
           onClick={async () => {
             if (window.confirm('تسجيل خروج؟')) {
                  const { auth } = await import('../lib/firebase');
                  await auth.signOut();
             }
          }}
          className="w-10 h-10 bg-white border border-gray-400/50 rounded flex items-center justify-center shadow-sm hover:shadow-inner"
        >
          <div className="transform rotate-180">
            <ArrowLeftToLine size={20} className="text-gray-600" />
          </div>
        </button>

        {/* Smiley */}
        <button type="button" className="w-10 h-10 flex items-center justify-center hover:bg-black/5 rounded-full transition-colors shrink-0">
          <Smile size={24} className="text-yellow-500 drop-shadow-sm" />
        </button>
        
        {/* Main Input */}
        <div className="flex-1 h-9 bg-white border border-gray-400 overflow-hidden shadow-inner flex items-center group focus-within:border-blue-500 transition-colors">
          <input
            ref={inputRef}
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="اكتب رسالتك هنا"
            className="flex-1 h-full bg-transparent px-3 text-[14px] font-black text-black outline-none placeholder:font-normal placeholder:text-gray-400"
            onKeyDown={(e) => e.key === 'Enter' && handleSendMessage(e)}
            disabled={sending}
          />
        </div>

        {/* Buttons Group */}
        <div className="flex items-center gap-1 shrink-0">
          <button type="button" className="w-10 h-10 flex items-center justify-center bg-[#555] hover:bg-[#333] border border-black shadow-sm text-gray-300">
             <LayoutGrid size={20} />
          </button>
          
          <button 
            onClick={handleSendMessage}
            disabled={sending || !inputText.trim()}
            className={cn(
              "h-10 px-4 bg-[#57606f] border border-black shadow-md flex items-center gap-2 group transition-all",
              (sending || !inputText.trim()) ? "opacity-50 grayscale" : "hover:bg-[#2d3436] active:scale-95"
            )}
          >
            <span className="text-white font-black text-[14px]">إرسال</span>
            <Send size={16} className="text-white transform rotate-[-90deg] group-hover:translate-x-[-2px] group-hover:translate-y-[-2px] transition-transform" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatRoom;
