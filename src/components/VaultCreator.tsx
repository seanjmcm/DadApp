import React, { useState } from 'react';
import { db, auth, handleFirestoreError, OperationType } from '../firebase';
import { collection, setDoc, doc, serverTimestamp } from 'firebase/firestore';
import { v4 as uuidv4 } from 'uuid';
import AudioRecorder from './AudioRecorder';
import ImageSelector from './ImageSelector';
import { Save, Share2, Sparkles, CheckCircle2, AlertCircle } from 'lucide-react';
import { GoogleGenAI } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export default function VaultCreator() {
  const [parentName, setParentName] = useState('');
  const [childName, setChildName] = useState('');
  const [recordings, setRecordings] = useState<string[]>(['', '', '']);
  const [image, setImage] = useState('');
  const [cringeQuote, setCringeQuote] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [vaultId, setVaultId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleRecord = (index: number, base64: string) => {
    const newRecordings = [...recordings];
    newRecordings[index] = base64;
    setRecordings(newRecordings);
  };

  const generateCringe = async () => {
    try {
      const resp = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Generate a short, funny, "cringe" piece of advice a parent would give their 13-year-old. It should be embarrassing but well-meaning. Use current (or slightly outdated) slang poorly. Length: 1 sentence.`,
      });
      setCringeQuote(resp.text?.replace(/"/g, '') || '');
    } catch (err) {
      console.error(err);
      setCringeQuote("Listen, I'm 'skibidi' proud of you, no cap. Let's touch grass together later?");
    }
  };

  const saveVault = async () => {
    if (!parentName || !childName) {
      setError("Names are mandatory for full embarrassment exposure.");
      return;
    }
    
    setIsSaving(true);
    setError(null);
    const id = uuidv4().slice(0, 8);
    const path = `vaults/${id}`;
    
    try {
      const data = {
        parentName,
        childName,
        image,
        recordings: recordings
          .filter(r => r !== '')
          .map((r, i) => ({
            title: `Parental Advice #${i + 1}`,
            audio: r,
            timestamp: new Date().toISOString()
          })),
        cringeQuote: cringeQuote || "Stay in school, don't do drugs, and remember: I'm always watching.",
        ownerId: auth.currentUser?.uid,
        createdAt: serverTimestamp()
      };

      await setDoc(doc(db, 'vaults', id), data);
      setVaultId(id);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, path);
      setError("The vault failed to lock! Check your connection.");
    } finally {
      setIsSaving(false);
    }
  };

  const shareUrl = `${window.location.origin}?v=${vaultId}`;

  if (vaultId) {
    return (
      <div className="max-w-2xl mx-auto p-12 bg-white border-4 border-black rounded-[40px] shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] text-center">
        <div className="w-20 h-20 bg-bento-green rounded-full border-4 border-black flex items-center justify-center mx-auto mb-6 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
          <CheckCircle2 size={40} className="text-white" />
        </div>
        <h2 className="text-5xl font-black uppercase mb-6 tracking-tight italic">Vault Sealed!</h2>
        <p className="mb-8 font-bold text-lg uppercase leading-tight opacity-80">Send this link to your child (or play it to them when they least expect it):</p>
        
        <div className="p-6 bg-zinc-100 border-4 border-black rounded-3xl font-mono text-sm break-all mb-8 shadow-inner">
          {shareUrl}
        </div>
        
        <button 
          onClick={() => {
            navigator.clipboard.writeText(shareUrl);
            alert("Link copied to clipboard! Prepare for eye-rolling.");
          }}
          className="w-full py-6 bg-bento-blue text-white rounded-[40px] border-4 border-black font-black uppercase text-2xl flex items-center justify-center gap-3 hover:translate-y-1 hover:shadow-none transition-all shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]"
        >
          <Share2 size={24} /> Copy Secret Link
        </button>
        
        <button 
           onClick={() => setVaultId(null)}
           className="mt-8 text-xs font-black underline uppercase tracking-widest opacity-40 hover:opacity-100 transition-opacity"
        >
          Create another vault of despair
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      <header className="bg-white border-4 border-black rounded-[40px] shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] p-8 flex items-center justify-between">
        <div>
          <h1 className="text-5xl font-black uppercase tracking-tight italic">
            Cringe Vault
          </h1>
          <p className="text-sm font-black uppercase tracking-widest opacity-60">Parental Propaganda Unit v1.3</p>
        </div>
        <div className="hidden md:flex gap-2">
          <div className="w-10 h-10 rounded-full bg-bento-red border-2 border-black" />
          <div className="w-10 h-10 rounded-full bg-bento-purple border-2 border-black" />
          <div className="w-10 h-10 rounded-full bg-bento-blue border-2 border-black" />
        </div>
      </header>

      <div className="grid md:grid-cols-2 gap-8">
        <section className="bg-white border-4 border-black rounded-[40px] p-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] space-y-6">
          <div className="space-y-1">
            <label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-2">Who is the offending parent?</label>
            <input 
              value={parentName}
              onChange={e => setParentName(e.target.value)}
              placeholder="e.g. The Cool Dad"
              className="w-full p-5 border-4 border-black rounded-3xl font-black text-lg outline-none focus:bg-bento-yellow/20 transition-colors"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-2">Target child name</label>
            <input 
              value={childName}
              onChange={e => setChildName(e.target.value)}
              placeholder="e.g. My Favorite Teen"
              className="w-full p-5 border-4 border-black rounded-3xl font-black text-lg outline-none focus:bg-bento-blue/10 transition-colors"
            />
          </div>

          <div className="space-y-1">
            <div className="flex justify-between items-center mb-1">
              <label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-2">Parental Wisdom Quote</label>
              <button 
                onClick={generateCringe}
                className="text-[10px] font-black uppercase tracking-widest flex items-center gap-1 bg-bento-purple text-white px-3 py-1 rounded-full border-2 border-black hover:scale-105 transition-transform"
              >
                <Sparkles size={10} /> AI Cringe
              </button>
            </div>
            <textarea 
              value={cringeQuote}
              onChange={e => setCringeQuote(e.target.value)}
              placeholder="Type something embarrassing..."
              className="w-full p-5 border-4 border-black rounded-3xl font-bold outline-none h-32 focus:bg-bento-purple/10 transition-colors resize-none"
            />
          </div>
        </section>

        <section className="space-y-8">
          <div className="bg-white border-4 border-black rounded-[40px] p-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
            <label className="text-[10px] font-black uppercase tracking-widest opacity-60 mb-4 block">Embarkment Evidence</label>
            <ImageSelector onSelect={setImage} label="The Face of Regret" />
          </div>

          <div className="bg-white border-4 border-black rounded-[40px] p-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] space-y-4">
            <label className="text-[10px] font-black uppercase tracking-widest opacity-60 mb-2 block">Voice Memos (3 Slots)</label>
            <AudioRecorder onRecord={(b) => handleRecord(0, b)} label="Msg 1: Life Advice" />
            <AudioRecorder onRecord={(b) => handleRecord(1, b)} label="Msg 2: Funny Story" />
            <AudioRecorder onRecord={(b) => handleRecord(2, b)} label="Msg 3: Random Shout" />
          </div>
        </section>
      </div>

      {error && (
        <div className="bg-bento-red text-white p-6 border-4 border-black rounded-3xl flex items-center gap-4 font-black uppercase shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
          <AlertCircle size={32} /> {error}
        </div>
      )}

      <button 
        onClick={saveVault}
        disabled={isSaving}
        className="w-full py-8 bg-bento-green text-white font-black text-4xl uppercase tracking-tighter border-4 border-black rounded-[40px] shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] hover:translate-y-1 hover:shadow-none transition-all flex items-center justify-center gap-4 disabled:opacity-50"
      >
        {isSaving ? <span className="animate-spin text-4xl">...</span> : <Save size={40} />}
        {isSaving ? 'Locking...' : 'Seal the Vault'}
      </button>
    </div>
  );
}
