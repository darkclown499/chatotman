import React, { useEffect, useState } from 'react';
import { collection, query, where, onSnapshot, orderBy } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { UserProfile, OperationType } from '../types';
import { handleFirestoreError } from '../lib/FirebaseContext';
import { Search, User as UserIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const Sidebar: React.FC = () => {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const q = query(
      collection(db, 'users'),
      where('isOnline', '==', true),
      orderBy('role', 'desc'),
      orderBy('displayName', 'asc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const usersData: UserProfile[] = [];
      snapshot.forEach((doc) => {
        usersData.push({ ...doc.data(), id: doc.id } as UserProfile);
      });
      setUsers(usersData);
    }, (err) => handleFirestoreError(err, OperationType.LIST, 'users'));

    return () => unsubscribe();
  }, []);

  const filteredUsers = users.filter(user => 
    user.displayName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <aside className="w-52 bg-[#f1f1f1] border-r border-[#333] flex flex-col hidden lg:flex shrink-0">
      <div className="h-10 bg-[#333] border-b border-black flex items-center px-2 gap-2 shadow-md">
        <Users size={14} className="text-[#f1c40f]" />
        <span className="text-white text-[11px] font-black tracking-wide">المتواجدون ({users.length})</span>
      </div>

      <div className="p-1 px-2 border-b border-gray-300 shadow-sm">
        <div className="relative">
          <input
            type="text"
            placeholder="بحث ..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-white border border-gray-400 rounded-sm text-[11px] py-1 px-2 focus:outline-none focus:border-blue-500 font-medium"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar p-1 space-y-0.5">
        {filteredUsers.map((user) => (
          <div
            key={user.id}
            className="flex items-center gap-1.5 p-1 px-1.5 bg-white border-b border-gray-100 hover:bg-blue-50/50 cursor-pointer transition-colors group"
          >
            <div className="relative shrink-0">
              <div className="w-9 h-9 bg-black rounded shadow-sm border border-black flex items-center justify-center overflow-hidden">
                 {user.avatarUrl ? (
                   <img src={user.avatarUrl} alt="" className="w-full h-full object-cover" />
                 ) : (
                   <div className="w-full h-full bg-black"></div>
                 )}
              </div>
              <div className="absolute -bottom-0.5 -left-0.5 w-2.5 h-2.5 bg-green-500 border border-white rounded-full"></div>
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-[12px] font-black truncate leading-tight" style={{ color: user.nameColor || '#000' }}>
                {user.displayName}
              </div>
              <div className="text-[9px] text-gray-400 truncate opacity-80 group-hover:opacity-100">
                {user.status || 'متواجد'}
              </div>
            </div>
          </div>
        ))}
      </div>
    </aside>
  );
};

export default Sidebar;
