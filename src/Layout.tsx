import React, { useState, useEffect } from 'react';
import { useFirebase } from './lib/FirebaseContext';
import { Tab, OperationType } from './types';
import { doc, setDoc, serverTimestamp, collection, query, where, onSnapshot } from 'firebase/firestore';
import { db } from './lib/firebase';
import { handleFirestoreError } from './lib/FirebaseContext';
import { motion, AnimatePresence } from 'motion/react';
import ChatRoom from './components/ChatRoom';
import Sidebar from './components/Sidebar';
import Wall from './components/Wall';
import Settings from './components/Settings';
import Login from './components/Login';
import Navigation from './components/Navigation';
import PrivateChats from './components/PrivateChats';
import RoomsList from './components/RoomsList';
import Header from './components/Header';

const Layout: React.FC = () => {
  const { user, profile, loading } = useFirebase();
  const [activeTab, setActiveTab] = useState<Tab>(Tab.CHAT);
  const [currentRoomId, setCurrentRoomId] = useState<string>('general');
  const [onlineCount, setOnlineCount] = useState(0);

  useEffect(() => {
    const q = query(collection(db, 'users'), where('isOnline', '==', true));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setOnlineCount(snapshot.size);
    }, (err) => {
      console.warn('Online count listener restricted in Layout:', err.code);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (user) {
      const userRef = doc(db, 'users', user.uid);
      
      const setOnline = async (online: boolean) => {
        try {
          await setDoc(userRef, {
            isOnline: online,
            lastSeen: serverTimestamp()
          }, { merge: true });
        } catch (e) {
          handleFirestoreError(e, OperationType.WRITE, `users/${user.uid}`, user);
        }
      };

      setOnline(true);
      
      const handleTabClose = () => {
        setOnline(false);
      };

      window.addEventListener('beforeunload', handleTabClose);
      return () => {
        window.removeEventListener('beforeunload', handleTabClose);
        setOnline(false);
      };
    }
  }, [user]);

  const roomNames: Record<string, string> = {
    'general': 'العامة',
    'syria': 'رواق السوريين',
    'palestine': 'صوت فلسطين',
    'egypt': 'قهوة المصريين',
    'maghreb': 'بوابة المغرب العربي',
    'gulf': 'مجلس الخليج',
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-[#333333] text-white">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#44bd32]"></div>
        <div className="mr-4 font-bold text-xl drop-shadow-lg">جاري التحميل...</div>
      </div>
    );
  }

  if (!user) {
    return <Login />;
  }

  return (
    <div className="flex flex-col h-screen bg-[#333333] text-black overflow-hidden font-sans" dir="rtl">
      <Header currentRoomId={roomNames[currentRoomId] || currentRoomId} />
      
      <main className="flex flex-1 overflow-hidden bg-white">
        {/* Main Content Area */}
        <div className="flex-1 flex flex-col min-w-0 bg-white border-l border-black overflow-hidden shadow-2xl relative z-10">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="flex-1 flex flex-col overflow-hidden"
            >
              {activeTab === Tab.CHAT && <ChatRoom roomId={currentRoomId} />}
              {activeTab === Tab.PRIVATE && <PrivateChats />}
              {activeTab === Tab.ROOMS && <RoomsList onSelectRoom={(id) => {
                setCurrentRoomId(id);
                setActiveTab(Tab.CHAT);
              }} />}
              {activeTab === Tab.WALL && <Wall />}
              {activeTab === Tab.SETTINGS && <Settings />}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Sidebar - User List */}
        <Sidebar />
      </main>

      <Navigation activeTab={activeTab} setActiveTab={setActiveTab} onlineCount={onlineCount} />
    </div>
  );
};

export default Layout;
