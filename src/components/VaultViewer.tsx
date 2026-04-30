import React, { useEffect, useState } from 'react';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { doc, getDoc } from 'firebase/firestore';
import { Play, Volume2, User, Heart, Lock, AlertTriangle, ShieldCheck } from 'lucide-react';
import { motion } from 'motion/react';

interface VaultViewerProps {
  id: string;
}

export default function VaultViewer({ id }: VaultViewerProps) {
  const [vault, setVault] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchVault() {
      try {
        const docRef = doc(db, 'vaults', id);
        const docSnap = await getDoc(docRef);
        
        if (docSnap.exists()) {
          setVault(docSnap.data());
        } else {
          setError("This vault doesn't exist. Maybe your parents forgot the code?");
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.GET, `vaults/${id}`);
        setError("Security breach! Unauthorized access or bad connection.");
      } finally {
        setLoading(false);
      }
    }
    fetchVault();
  }, [id]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
          className="text-yellow-500"
        >
          <Lock size={80} />
        </motion.div>
        <p className="font-black text-2xl uppercase tracking-widest animate-pulse">Decrypting Parent Wisdom...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-xl mx-auto p-8 border-4 border-black bg-red-50 shadow-[10px_10px_0px_0px_rgba(255,0,0,1)] text-center">
        <AlertTriangle size={64} className="mx-auto text-red-500 mb-4" />
        <h2 className="text-3xl font-black uppercase mb-4">Access Denied</h2>
        <p className="font-bold text-lg">{error}</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto pb-20">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Header Card */}
        <motion.div 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="md:col-span-8 bg-white border-4 border-black rounded-[40px] shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] p-8 flex flex-col justify-center relative overflow-hidden"
        >
          <div className="absolute top-4 right-4 bg-bento-red text-white text-[10px] font-black uppercase px-2 py-1 rounded border-2 border-black -rotate-3">
            Top Secret
          </div>
          <div className="flex items-center gap-4 mb-4">
            <div className="w-16 h-16 bg-bento-red rounded-full border-4 border-black flex items-center justify-center shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] shrink-0">
               <Volume2 size={32} className="text-white" />
            </div>
            <div>
              <h1 className="text-5xl font-black uppercase tracking-tight italic leading-none">Parental Propaganda</h1>
              <p className="text-sm font-black uppercase tracking-widest opacity-60 mt-1 italic">Vault v1.3 • {vault.parentName}</p>
            </div>
          </div>
          <p className="text-xl font-bold italic opacity-80 border-l-4 border-bento-yellow pl-4">
            "Because I said so, that's why." — The Law
          </p>
        </motion.div>

        {/* Image Card */}
        <motion.div 
          initial={{ x: 20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="md:col-span-4 bg-bento-purple border-4 border-black rounded-[40px] shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] overflow-hidden relative group h-[300px] md:h-auto"
        >
          {vault.image ? (
            <img src={vault.image} alt="Evidence" className="w-full h-full object-cover grayscale hover:grayscale-0 transition-all duration-500" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-white/20">
              <User size={120} strokeWidth={1} />
            </div>
          )}
          <div className="absolute inset-x-0 bottom-6 px-6 z-20">
             <div className="bg-white border-4 border-black rounded-2xl p-3 flex items-center justify-between shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                <span className="font-black text-xs uppercase truncate pr-2">Evidence_01.jpg</span>
                <div className="flex gap-1 shrink-0">
                   <div className="w-2 h-2 rounded-full bg-bento-red border border-black" />
                   <div className="w-2 h-2 rounded-full bg-bento-yellow border border-black" />
                   <div className="w-2 h-2 rounded-full bg-bento-green border border-black" />
                </div>
             </div>
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent pointer-events-none" />
        </motion.div>

        {/* Quote Card */}
        <motion.div 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="md:col-span-12 bg-white border-4 border-black rounded-[40px] shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] p-8 flex flex-col items-center justify-center text-center space-y-4"
        >
          <h3 className="text-sm font-black uppercase tracking-[0.2em] opacity-40">Intelligence Briefing for {vault.childName}</h3>
          <p className="text-3xl md:text-4xl font-black uppercase tracking-tight leading-tight italic">
            "{vault.cringeQuote}"
          </p>
        </motion.div>

        {/* Recordings */}
        {vault.recordings?.map((rec: any, idx: number) => {
          const colors = ['bg-bento-orange', 'bg-bento-blue', 'bg-bento-green'];
          return (
            <motion.div 
              key={idx}
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.3 + (idx * 0.1) }}
              className={`md:col-span-4 ${colors[idx % colors.length]} border-4 border-black rounded-[40px] shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] p-8 flex flex-col justify-between text-white group`}
            >
              <div className="flex justify-between items-start mb-6">
                <span className="text-xs font-black uppercase bg-black text-white px-2 py-1 rounded border border-white/20">MEMO 0{idx + 1}</span>
                <Play size={20} className="opacity-40 group-hover:opacity-100 transition-opacity" />
              </div>
              
              <h4 className="text-2xl font-black mb-6 leading-tight uppercase">{rec.title}</h4>
              
              <div className="mt-auto space-y-4">
                 <audio src={rec.audio} controls className="w-full h-8 invert opacity-80 hover:opacity-100 transition-opacity" />
                 <p className="text-[10px] font-black uppercase tracking-widest opacity-60 text-center">
                   Recorded: {new Date(rec.timestamp).toLocaleDateString()}
                 </p>
              </div>
            </motion.div>
          );
        })}
      </div>
      
      <div className="mt-16 text-center text-[10px] font-black uppercase tracking-[0.3em] opacity-30 hover:opacity-100 transition-opacity flex items-center justify-center gap-4">
        <div className="h-[2px] flex-1 bg-black/10" />
        Encryption: Maximum Over-Parenting
        <div className="h-[2px] flex-1 bg-black/10" />
      </div>
    </div>
  );
}
