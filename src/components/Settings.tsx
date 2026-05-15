import React, { useState } from 'react';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useFirebase, handleFirestoreError } from '../lib/FirebaseContext';
import { OperationType } from '../types';
import { Save, User, Palette, Type, Layout, Trash2, Camera } from 'lucide-react';
import { motion } from 'motion/react';

const Settings: React.FC = () => {
  const { profile } = useFirebase();
  const [formData, setFormData] = useState({
    displayName: profile?.displayName || '',
    status: profile?.status || '',
    nameColor: profile?.nameColor || '#000000',
    fontColor: profile?.fontColor || '#444444',
    bgColor: profile?.bgColor || '#ffffff',
    statusColor: profile?.statusColor || '#888888',
    avatarUrl: profile?.avatarUrl || '',
  });
  const [saving, setSaving] = useState(false);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile || saving) return;

    setSaving(true);
    try {
      await updateDoc(doc(db, 'users', profile.id), formData);
      alert('تم حفظ الإعدادات بنجاح');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${profile.id}`);
    } finally {
      setSaving(false);
    }
  };

  const ColorInput = ({ label, value, onChange, icon: Icon }: any) => (
    <div className="flex items-center justify-between p-3 bg-white rounded-xl border border-gray-100 shadow-sm">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-gray-50 rounded-lg">
          <Icon size={18} className="text-gray-500" />
        </div>
        <span className="text-sm font-bold text-gray-700">{label}</span>
      </div>
      <input
        type="color"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-10 h-10 rounded-lg cursor-pointer border-none p-0 bg-transparent"
      />
    </div>
  );

  return (
    <div className="flex flex-col h-full bg-[#f0f2f5] overflow-y-auto custom-scrollbar p-4">
      <form onSubmit={handleUpdate} className="max-w-xl mx-auto w-full space-y-6">
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 space-y-4"
        >
          <div className="flex items-center gap-3 mb-2">
            <User size={20} className="text-green-600" />
            <h2 className="font-black text-lg">المعلومات الشخصية</h2>
          </div>
          
          <div className="space-y-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] uppercase tracking-widest font-bold text-gray-400 mr-1">الاسم المستعار</label>
              <input
                type="text"
                value={formData.displayName}
                onChange={(e) => setFormData({ ...formData, displayName: e.target.value })}
                className="w-full bg-[#f0f2f5] border-none rounded-xl p-3 text-sm focus:ring-2 focus:ring-green-500"
                maxLength={20}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] uppercase tracking-widest font-bold text-gray-400 mr-1">الحالة</label>
              <input
                type="text"
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                className="w-full bg-[#f0f2f5] border-none rounded-xl p-3 text-sm focus:ring-2 focus:ring-green-500"
                maxLength={100}
              />
            </div>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 space-y-4"
        >
          <div className="flex items-center gap-3 mb-2">
            <Palette size={20} className="text-green-600" />
            <h2 className="font-black text-lg">الألوان والتخصيص</h2>
          </div>
          
          <div className="grid grid-cols-1 gap-3">
            <ColorInput label="لون الاسم" value={formData.nameColor} onChange={(val: string) => setFormData({ ...formData, nameColor: val })} icon={Type} />
            <ColorInput label="لون الخط" value={formData.fontColor} onChange={(val: string) => setFormData({ ...formData, fontColor: val })} icon={Type} />
            <ColorInput label="لون الخلفية" value={formData.bgColor} onChange={(val: string) => setFormData({ ...formData, bgColor: val })} icon={Layout} />
            <ColorInput label="لون الحالة" value={formData.statusColor} onChange={(val: string) => setFormData({ ...formData, statusColor: val })} icon={Palette} />
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 space-y-4"
        >
           <button
            type="button"
            className="w-full flex items-center justify-between p-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors group"
          >
            <div className="flex items-center gap-3">
              <Camera size={18} className="text-gray-500" />
              <span className="text-sm font-bold text-gray-700">تغيير الصورة الشخصية</span>
            </div>
            <div className="w-10 h-10 rounded border-2 border-white overflow-hidden shadow-sm">
              <img src={formData.avatarUrl || 'https://via.placeholder.com/40'} alt="Avatar" className="w-full h-full object-cover" />
            </div>
          </button>
        </motion.div>

        <button
          type="submit"
          disabled={saving}
          className="w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white font-black py-4 rounded-2xl shadow-xl shadow-green-900/10 flex items-center justify-center gap-3 transition-all active:scale-[0.98]"
        >
          <Save size={24} />
          <span>حفظ جميع التعديلات</span>
        </button>

        <button
          type="button"
          onClick={() => alert('تم تسجيل الخروج')}
          className="w-full bg-red-50 text-red-600 hover:bg-red-100 font-bold py-3 rounded-2xl flex items-center justify-center gap-3 transition-colors border border-red-100"
        >
          <Trash2 size={20} />
          <span>تسجيل الخروج</span>
        </button>
      </form>
    </div>
  );
};

export default Settings;
