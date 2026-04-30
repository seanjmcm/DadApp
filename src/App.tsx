import React, { useState, useEffect } from 'react';
import { auth, loginWithGoogle } from './firebase';
import { onAuthStateChanged, User } from 'firebase/auth';
import VaultCreator from './components/VaultCreator';
import VaultViewer from './components/VaultViewer';
import { LogIn, Info, ShieldAlert, Heart, Music, Ghost } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [vaultId, setVaultId] = useState<string | null>(null);

  useEffect(() => {
    // Check URL for vault ID
    const params = new URLSearchParams(window.location.search);
    const v = params.get('v');
    if (v) setVaultId(v);

    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleLogin = async () => {
    try {
      await loginWithGoogle();
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return null;

  // View Mode: Child viewing a vault
  if (vaultId) {
    return (
      <main className="min-h-screen bg-bento-yellow p-4 md:p-12 font-sans selection:bg-bento-yellow selection:text-black">
        <VaultViewer id={vaultId} />
        <div className="fixed bottom-4 right-4 z-50">
           <button 
             onClick={() => window.location.href = window.location.origin}
             className="px-6 py-3 bg-white text-black font-black uppercase text-sm border-4 border-black rounded-2xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-y-1 hover:shadow-none transition-all"
           >
             Create Your Own
           </button>
        </div>
      </main>
    );
  }

  // Creator Mode: Parent building a vault
  return (
    <main className="min-h-screen bg-bento-yellow p-4 md:p-12 font-sans selection:bg-bento-blue selection:text-white">
      <AnimatePresence mode="wait">
        {user ? (
          <motion.div 
            key="creator"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="relative"
          >
            <div className="max-w-3xl mx-auto flex justify-between items-center mb-8 bg-white border-4 border-black rounded-2xl p-3 px-6 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
               <div className="flex items-center gap-2 text-xs font-black uppercase tracking-tighter">
                  <div className="w-3 h-3 bg-bento-green rounded-full border-2 border-black" />
                  Agent: {user.displayName || 'Parent'}
               </div>
               <button 
                 onClick={() => auth.signOut()}
                 className="text-[10px] uppercase font-black hover:text-bento-red transition-colors"
               >
                 Sign Out
               </button>
            </div>
            <VaultCreator />
          </motion.div>
        ) : (
          <motion.div 
            key="landing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="max-w-4xl mx-auto py-12 md:py-24 space-y-12 text-center"
          >
            <div className="space-y-4">
              <h1 className="text-7xl md:text-9xl font-black uppercase italic leading-[0.8] tracking-tighter text-black">
                CRINGE<br />
                <span className="text-yellow-400 stroke-black stroke-2" style={{ WebkitTextStroke: '3px black' }}>VAULT</span>
              </h1>
              <p className="text-xl md:text-2xl font-bold uppercase tracking-widest bg-black text-white inline-block px-4 py-1">
                Parental Legacy Survival Unit
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              {[
                { icon: <Music size={32} />, title: "3 Audio Slots", desc: "For that one story you tell at every dinner party.", color: 'bg-white' },
                { icon: <Ghost size={32} />, title: "Visual Proof", desc: "Show them what 'cool' looked like in 2004.", color: 'bg-white' },
                { icon: <Heart size={32} />, title: "AI Wisdom", desc: "Embarrassing advice generated via neural cringe.", color: 'bg-white' },
              ].map((f, i) => (
                <div key={i} className={`p-8 border-4 border-black ${f.color} rounded-[40px] shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] hover:-translate-x-1 hover:-translate-y-1 transition-transform`}>
                  <div className="mb-4 text-black">{f.icon}</div>
                  <h3 className="text-2xl font-black uppercase mb-2 tracking-tight">{f.title}</h3>
                  <p className="text-sm font-bold opacity-80 uppercase leading-tight">{f.desc}</p>
                </div>
              ))}
            </div>

            <div className="pt-12">
               <button 
                 onClick={handleLogin}
                 className="group relative px-12 py-6 bg-bento-blue text-white border-4 border-black rounded-[40px] font-black text-3xl uppercase italic shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] hover:translate-y-1 hover:shadow-none transition-all flex items-center gap-4 mx-auto"
               >
                 <LogIn size={40} />
                 Enter Parent Mode
               </button>
               <p className="mt-6 font-mono text-xs font-bold text-zinc-500 uppercase tracking-widest flex items-center justify-center gap-2">
                 <ShieldAlert size={14} /> WARNING: SECURE AGAINST EYE-ROLLING
               </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <footer className="mt-24 pt-12 border-t-4 border-black/10 flex flex-col md:flex-row justify-between items-center gap-4 opacity-50 px-4 md:px-0">
        <div className="text-[10px] font-mono font-bold uppercase">© 2026 CringeVault Industries Inc.</div>
        <div className="flex gap-6">
          <a href="#" className="text-[10px] font-mono font-bold uppercase hover:underline">Privacy Policy (Lol)</a>
          <a href="#" className="text-[10px] font-mono font-bold uppercase hover:underline">Child Support</a>
        </div>
      </footer>
    </main>
  );
}
