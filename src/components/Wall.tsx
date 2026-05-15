import React, { useEffect, useState } from 'react';
import { collection, query, orderBy, limit, onSnapshot, addDoc, serverTimestamp, doc, getDoc, updateDoc, increment } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useFirebase, handleFirestoreError } from '../lib/FirebaseContext';
import { WallPost, OperationType, UserProfile } from '../types';
import { Send, Heart, MessageSquare, Image as ImageIcon, User, Trash2 } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { ar } from 'date-fns/locale';
import { motion, AnimatePresence } from 'motion/react';

const Wall: React.FC = () => {
  const { profile } = useFirebase();
  const [posts, setPosts] = useState<WallPost[]>([]);
  const [inputText, setInputText] = useState('');
  const [sending, setSending] = useState(false);
  const [profilesCache, setProfilesCache] = useState<Record<string, UserProfile>>({});

  useEffect(() => {
    const q = query(
      collection(db, 'wall_posts'),
      orderBy('createdAt', 'desc'),
      limit(20)
    );

    const unsubscribe = onSnapshot(q, async (snapshot) => {
      const postsData: WallPost[] = [];
      const newUids = new Set<string>();

      snapshot.forEach((doc) => {
        const data = doc.data();
        postsData.push({ ...data, id: doc.id } as WallPost);
        if (!profilesCache[data.authorId]) {
          newUids.add(data.authorId);
        }
      });

      if (newUids.size > 0) {
        const newCache = { ...profilesCache };
        await Promise.all(Array.from(newUids).map(async (uid) => {
          try {
            const userDoc = await getDoc(doc(db, 'users', uid));
            if (userDoc.exists()) {
              newCache[uid] = userDoc.data() as UserProfile;
            }
          } catch (e) {}
        }));
        setProfilesCache(newCache);
      }

      setPosts(postsData);
    }, (err) => handleFirestoreError(err, OperationType.LIST, 'wall_posts'));

    return () => unsubscribe();
  }, []);

  const handlePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || !profile || sending) return;

    setSending(true);
    try {
      await addDoc(collection(db, 'wall_posts'), {
        authorId: profile.id,
        content: inputText.trim(),
        likes: 0,
        createdAt: serverTimestamp(),
      });
      setInputText('');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'wall_posts');
    } finally {
      setSending(false);
    }
  };

  const handleLike = async (postId: string) => {
    try {
      await updateDoc(doc(db, 'wall_posts', postId), {
        likes: increment(1)
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `wall_posts/${postId}`);
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#f0f2f5] overflow-y-auto custom-scrollbar">
      {/* Post input */}
      <div className="p-4 bg-white border-b border-gray-200 sticky top-0 z-10 shadow-sm">
        <form onSubmit={handlePost} className="space-y-3">
          <textarea
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="ماذا يدور في ذهنك؟"
            className="w-full bg-[#f0f2f5] border-none rounded-xl p-3 text-sm focus:ring-2 focus:ring-green-500 resize-none min-h-[100px]"
          />
          <div className="flex items-center justify-between">
            <button type="button" className="text-gray-500 hover:text-green-600 flex items-center gap-2 text-xs transition-colors">
              <ImageIcon size={18} />
              <span>إضافة صورة</span>
            </button>
            <button
              type="submit"
              disabled={!inputText.trim() || sending}
              className="bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white px-6 py-2 rounded-full font-bold text-sm transition-all shadow-md active:scale-95"
            >
              نشر
            </button>
          </div>
        </form>
      </div>

      {/* Posts feed */}
      <div className="p-4 space-y-4">
        {posts.map((post) => {
          const author = profilesCache[post.authorId];
          const time = post.createdAt?.toDate ? formatDistanceToNow(post.createdAt.toDate(), { addSuffix: true, locale: ar }) : '';

          return (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              key={post.id}
              className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden"
            >
              <div className="p-4 flex items-center gap-3">
                {author?.avatarUrl ? (
                  <img src={author.avatarUrl} alt="" className="w-12 h-12 rounded-xl object-cover border border-gray-100" />
                ) : (
                  <div className="w-12 h-12 rounded-xl bg-gray-100 flex items-center justify-center border border-gray-200">
                    <User size={24} className="text-gray-400" />
                  </div>
                )}
                <div>
                  <h3 
                    className="font-black text-sm"
                    style={{ color: author?.nameColor || '#333' }}
                  >
                    {author?.displayName || 'User'}
                  </h3>
                  <span className="text-[10px] text-gray-400">{time}</span>
                </div>
              </div>

              <div className="px-4 pb-4">
                <p className="text-sm text-gray-700 whitespace-pre-wrap leading-relaxed">
                  {post.content}
                </p>
                {post.imageUrl && (
                  <img src={post.imageUrl} alt="Post" className="mt-3 rounded-xl w-full max-h-[300px] object-cover" />
                )}
              </div>

              <div className="px-4 py-3 bg-gray-50 flex items-center gap-4 border-t border-gray-100">
                <button 
                  onClick={() => handleLike(post.id)}
                  className="flex items-center gap-1.5 text-gray-500 hover:text-red-500 transition-colors group"
                >
                  <Heart size={18} className={post.likes > 0 ? "fill-red-500 text-red-500" : ""} />
                  <span className="text-xs font-bold">{post.likes}</span>
                </button>
                <button className="flex items-center gap-1.5 text-gray-500 hover:text-green-600 transition-colors">
                  <MessageSquare size={18} />
                  <span className="text-xs font-bold">تعليق</span>
                </button>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};

export default Wall;
