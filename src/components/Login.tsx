import React, { useState, useEffect } from 'react';
import { useFirebase } from '../lib/FirebaseContext';
import { RefreshCw, Phone, Info, Shield, Star, Users, User, UserPlus, Eye, EyeOff } from 'lucide-react';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { db } from '../lib/firebase';

type LoginMode = 'guest' | 'member' | 'register';

const Login: React.FC = () => {
  const { signInAsGuest, signInAsMember, registerMember } = useFirebase();
  const [mode, setMode] = useState<LoginMode>('guest');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [onlineCount, setOnlineCount] = useState(0);

  useEffect(() => {
    const q = query(collection(db, 'users'), where('isOnline', '==', true));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setOnlineCount(snapshot.size);
    }, (err) => {
      // Gracefully handle permission denied for public count if rules are strict
      console.warn('Online count listener restricted:', err.code);
    });
    return () => unsubscribe();
  }, []);

  const handleSubmit = async () => {
    if (!username.trim()) {
      setError('يرجى إدخال اسم المستخدم');
      return;
    }
    if (mode !== 'guest' && !password.trim()) {
      setError('يرجى إدخال كلمة المرور');
      return;
    }

    setLoading(true);
    setError('');
    try {
      if (mode === 'guest') {
        await signInAsGuest(username);
      } else if (mode === 'member') {
        await signInAsMember(username, password);
      } else if (mode === 'register') {
        await registerMember(username, password);
      }
    } catch (err: any) {
      console.error('Login Error:', err);
      const code = err.code || '';
      const msg = err.message || '';
      
      const isRestricted = code === 'auth/operation-not-allowed' || 
                           code === 'auth/admin-restricted-operation' ||
                           msg.includes('restricted-operation');

      if (isRestricted) {
        setError('خطأ: نظام التسجيل معطل. يرجى الضغط على "Add new provider" في لوحة تحكم Firebase وتفعيل "Email/Password" لكي يعمل نظام الأعضاء.');
      } else if (code === 'auth/user-not-found') {
        setError('المستخدم غير موجود، يرجى تسجيل العضوية أولاً');
      } else if (code === 'auth/wrong-password') {
        setError('كلمة المرور غير صحيحة');
      } else if (code === 'auth/email-already-in-use') {
        setError('اسم المستخدم هذا مستخدم بالفعل');
      } else {
        setError(msg || 'حدث خطأ في العملية');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#3e3e4f] flex items-center justify-center p-0 sm:p-4 font-['Cairo',_Tahoma,_Arial]" dir="rtl">
      <div className="w-full max-w-[420px] bg-white border border-gray-400 shadow-2xl flex flex-col h-screen sm:h-auto sm:max-h-[95vh] overflow-hidden">
        
        {/* Top bar */}
        <div className="bg-[#2d3436] p-1 flex h-11 items-center justify-between border-b border-black px-2 shrink-0">
          <button className="bg-[#44bd32] p-1 rounded hover:bg-[#2ecc71] transition-colors shadow-md border border-white/10 h-8 w-8 flex items-center justify-center">
            <RefreshCw size={16} className="text-white" />
          </button>

          <div className="flex-1 px-4 overflow-hidden text-center">
            <div className="text-[11px] text-white font-bold truncate">
              شات عثمان الكتابي
            </div>
          </div>

          <div className="w-8 h-8 bg-black flex items-center justify-center border border-white/10 p-0.5 shrink-0 overflow-hidden shadow-lg">
            <img 
              src="https://img.icons8.com/ios-filled/50/ffffff/chat.png" 
              alt="Logo" 
              className="w-full h-full object-contain" 
            />
          </div>
        </div>

        {/* Banner Area */}
        <div className="bg-white border-b border-gray-300 h-56 relative overflow-hidden shrink-0">
          <img 
            src="https://images.unsplash.com/photo-1583512676605-93479901f440?q=80&w=600&auto=format&fit=crop" 
            className="w-full h-full object-cover" 
            alt="Banner" 
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent flex flex-col items-center justify-center text-white p-4">
            <div className="relative mb-2">
              <h1 className="text-5xl font-black italic drop-shadow-[0_4px_4px_rgba(0,0,0,1)] tracking-tighter text-[#eaeaea]">عثمان</h1>
              <span className="absolute -top-4 right-0 text-[10px] bg-white/20 px-1 rounded">jawallhost.co</span>
            </div>
            <p className="text-[11px] font-bold drop-shadow-md text-gray-200 mt-2">مسابقات • فعاليات • مقالات • جوائز</p>
          </div>
        </div>

        {/* Welcome Message Bar */}
        <div className="bg-[#405361] text-white text-[11px] p-1.5 font-bold border-y border-black overflow-hidden whitespace-nowrap shrink-0">
          <div className="animate-marquee inline-block px-4">
            شات عثمان يرحب بكم في كل مكان • أهلاً وسهلاً بالجميع • نرجو من الجميع الالتزام بالقوانين
          </div>
        </div>

        {/* Links Area */}
        <div className="p-2 bg-white flex flex-wrap justify-center gap-1.5 border-b border-gray-200 shadow-inner shrink-0">
          <button className="bg-[#636e72] text-white text-[11px] px-4 py-1.5 rounded-full flex items-center gap-1.5 hover:bg-[#2d3436] transition-all shadow-sm border border-black/20">
            <Phone size={12} className="rotate-270" />
            اتصل بنا
          </button>
          <button className="bg-[#636e72] text-white text-[11px] px-4 py-1.5 rounded-full flex items-center gap-1.5 hover:bg-[#2d3436] transition-all shadow-sm border border-black/20">
            <Info size={12} />
            الاسئلة
          </button>
          <button className="bg-[#636e72] text-white text-[11px] px-4 py-1.5 rounded-full flex items-center gap-1.5 hover:bg-[#2d3436] transition-all shadow-sm border border-black/20">
            <Shield size={12} />
            القوانين
          </button>
          <button className="bg-[#636e72] text-white text-[11px] px-4 py-1.5 rounded-full flex items-center gap-1.5 hover:bg-[#2d3436] transition-all shadow-sm border border-black/20">
            <Star size={12} />
            الاشتراكات
          </button>
        </div>

        {/* Members Options Tabs */}
        <div className="flex border-b border-gray-300 text-[#0066cc] font-bold text-[13px] select-none shrink-0 bg-[#f9f9f9]">
          <button 
            onClick={() => setMode('register')}
            className={`flex-1 p-2.5 flex items-center justify-center gap-2 transition-all border-l border-gray-300 ${mode === 'register' ? 'bg-white text-gray-900 border-t-2 border-t-[#0066cc] -mb-[1px]' : 'hover:bg-white'}`}
          >
            <UserPlus size={16} className="text-[#3b82f6]" /> تسجيل عضوية
          </button>
          <button 
            onClick={() => setMode('member')}
            className={`flex-1 p-2.5 flex items-center justify-center gap-2 transition-all border-l border-gray-300 ${mode === 'member' ? 'bg-white text-gray-900 border-t-2 border-t-[#0066cc] -mb-[1px]' : 'hover:bg-white'}`}
          >
            <Users size={16} className="text-[#3b82f6]" /> دخول الاعضاء
          </button>
          <button 
            onClick={() => setMode('guest')}
            className={`flex-1 p-2.5 flex items-center justify-center gap-2 transition-all ${mode === 'guest' ? 'bg-white text-gray-900 border-t-2 border-t-[#0066cc] -mb-[1px]' : 'hover:bg-white'}`}
          >
            <User size={16} className="text-[#3b82f6]" /> دخول الزوار
          </button>
        </div>

        {/* Login Form Content */}
        <div className="p-4 bg-white space-y-2 border-b border-gray-300 shrink-0 min-h-[140px] flex flex-col justify-center">
          {error && (
            <div className="text-red-600 text-[11px] font-bold text-center bg-red-50 p-2 border border-red-200 rounded mb-2">
              {error}
            </div>
          )}
          
          {mode === 'guest' ? (
            <div className="flex gap-2 items-center">
              <input 
                type="text" 
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="flex-1 border border-gray-400 p-2 text-[13px] outline-none font-bold text-gray-800 placeholder:font-normal h-10 shadow-sm"
                placeholder="اسم المستخدم..."
              />
              <button 
                onClick={handleSubmit}
                disabled={loading}
                className="bg-[#636e72] text-white px-8 h-10 font-bold text-sm border border-black/20 hover:bg-[#2d3436] transition-colors disabled:opacity-50 shadow-md shrink-0"
              >
                دخول
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              <div className="flex">
                <input 
                  type="text" 
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full border border-gray-400 p-2 text-[13px] outline-none font-bold text-gray-800 placeholder:font-normal h-10 shadow-sm"
                  placeholder="اكتب اسم العضو"
                />
              </div>

              <div className="flex gap-2 items-center">
                <div className="flex-1 flex border border-gray-400 items-center overflow-hidden h-10 shadow-sm">
                   <input 
                    type={showPassword ? "text" : "password"} 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="flex-1 p-2 text-[13px] outline-none font-bold text-gray-800 placeholder:font-normal"
                    placeholder="اكتب كلمه المرور"
                  />
                </div>
                <button 
                  onClick={handleSubmit}
                  disabled={loading}
                  className="bg-[#636e72] text-white px-8 h-10 font-bold text-sm border border-black/20 hover:bg-[#2d3436] transition-colors disabled:opacity-50 shadow-md shrink-0"
                >
                  دخول
                </button>
                <button 
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-gray-500 hover:text-gray-800 transition-colors p-1"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Online Bar */}
        <div className="flex font-bold text-[13px] h-9 border-y border-black overflow-hidden bg-[#405361] select-none shrink-0 shadow-[inset_0_2px_10px_rgba(0,0,0,0.5)]">
          {/* Right Section (Count) */}
          <div className="w-24 bg-gradient-to-b from-[#76c965] to-[#5ea150] flex items-center justify-center gap-2 border-l border-black/30 shadow-[inset_0_1px_0_rgba(255,255,255,0.4)] text-white shrink-0">
            <Users size={16} className="drop-shadow-md text-white" />
            <span className="drop-shadow-md text-sm">{onlineCount}</span>
          </div>

          {/* Spacer Section (Middle) */}
          <div className="flex-1 flex items-center justify-center">
          </div>

          {/* Left Section (Status) */}
          <div className="w-32 bg-gradient-to-b from-[#76c965] to-[#5ea150] flex items-center justify-center border-r border-black/30 shadow-[inset_0_1px_0_rgba(255,255,255,0.4)] text-white shrink-0">
            <span className="drop-shadow-md text-sm">متصل</span>
          </div>
        </div>

        {/* Users List Simulated */}
        <div className="flex-1 bg-white overflow-y-auto custom-scrollbar">
          {[
            { type: 'user', name: "خـــالـــد", status: "(عضو جديد)", avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&h=100&fit=crop", flag: "https://flagcdn.com/w40/sa.png" },
            { type: 'user', name: "🦋خـلـود", status: "(غير مسجل)", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop", flag: "https://flagcdn.com/w40/sa.png" },
            { type: 'user', name: "👑ÉTOILE", status: "⭐⭐⭐", avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop", flag: "https://flagcdn.com/w40/us.png" },
            { 
              type: 'featured', 
              tag: "TAG عـــا", 
              mainText: "لا تقترب من", 
              subText: "أحسن أسباهها", 
              image: "https://images.unsplash.com/photo-1511216173031-4f51d8de968a?q=80&w=400&auto=format&fit=crop" 
            },
            { type: 'user', name: "❤️زاهيه", status: "كل وصوفي زاهيه", avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=100&h=100&fit=crop", flag: "https://flagcdn.com/w40/sa.png" },
            { type: 'user', name: "🛡️VII", status: "I'll die anyway", avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop", flag: "https://flagcdn.com/w40/sa.png" },
            { 
              type: 'featured', 
              tag: "مـسـابقـات", 
              mainText: "جوائز قيمة", 
              subText: "اشترك الآن مجاناً", 
              image: "https://images.unsplash.com/photo-1513151233558-d860c5398176?q=80&w=400&auto=format&fit=crop" 
            },
            { type: 'user', name: "🐱طفـشـانة", status: "❤️طفشان", avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop", flag: "https://flagcdn.com/w40/iq.png" },
            { type: 'user', name: "مُـنـحرف", status: "(غير مسجل)", avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=100&h=100&fit=crop", flag: "https://flagcdn.com/w40/se.png" },
            { type: 'user', name: "🛡️Ponya", status: "□", avatar: "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=100&h=100&fit=crop", flag: "https://flagcdn.com/w40/us.png" }
          ].map((u, i) => u.type === 'user' ? (
            <div key={i} className="flex h-16 border-b border-gray-100 hover:bg-gray-50 transition-colors group cursor-pointer">
              {/* Flag section (Right side in RTL) */}
              <div className="w-10 flex items-start justify-end p-2 pt-1 order-1">
                <img src={u.flag} className="w-5 shadow-sm border border-black/10" alt="flag" />
              </div>

              {/* Text section (Middle) */}
              <div className="flex-1 flex flex-col justify-center px-3 gap-0.5 order-2 text-left items-end">
                <div className="text-[13px] font-bold text-gray-800 flex items-center gap-1 justify-end group-hover:text-[#0066cc] transition-colors">
                  {u.name}
                </div>
                <div className="text-[11px] text-[#0066cc] font-medium whitespace-nowrap overflow-hidden text-ellipsis">
                  {u.status}
                </div>
              </div>

              {/* Avatar section (Left side in RTL) */}
              <div className="w-16 h-16 shrink-0 bg-gray-200 border-r border-gray-100 p-[1px] order-3 overflow-hidden">
                <img src={u.avatar} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" alt="" />
              </div>
            </div>
          ) : (
            <div key={i} className="border-y border-gray-200 flex flex-col bg-black text-white p-0 relative overflow-hidden group">
              <div className="flex items-center gap-2 p-2 bg-white border-b border-gray-200 justify-between">
                 <span className="text-xs font-black text-black">تاج {u.tag}</span>
                 <div className="flex gap-0.5">
                    {[1,2,3,4,5].map(s => <Star key={s} size={10} className="fill-gray-400 text-gray-400" />)}
                 </div>
              </div>
              <div className="relative aspect-[2/1] flex flex-col items-center justify-center p-0">
                <img src={u.image} className="absolute inset-0 w-full h-full object-cover opacity-80 group-hover:scale-105 transition-transform duration-1000" alt="" />
                <div className="relative z-10 text-center p-4 bg-gradient-to-t from-black/60 via-transparent to-transparent w-full h-full flex flex-col justify-end pb-8">
                  <p className="text-xl font-black text-white drop-shadow-[0_2px_4px_rgba(0,0,0,1)] uppercase tracking-tighter">{u.mainText}</p>
                  <p className="text-[11px] font-bold text-gray-200 drop-shadow-[0_1px_2px_rgba(0,0,0,1)] mt-1"># {u.subText} #</p>
                </div>
              </div>
            </div>
          ))}
        </div>

          <div className="bg-gray-100 border-t border-gray-300 py-3 text-center text-[11px] text-gray-600 font-bold shrink-0">
            Copyright © 2021 بلانكتون هوست . All Rights Reserved
          </div>
      </div>
    </div>
  );
};

export default Login;
