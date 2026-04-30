import React, { useState, useRef } from 'react';
import { Mic, Square, Play, Trash2, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface AudioRecorderProps {
  onRecord: (base64: string) => void;
  label: string;
}

export default function AudioRecorder({ onRecord, label }: AudioRecorderProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(chunksRef.current, { type: 'audio/webm' });
        const url = URL.createObjectURL(audioBlob);
        setAudioUrl(url);

        const reader = new FileReader();
        reader.readAsDataURL(audioBlob);
        reader.onloadend = () => {
          const base64data = reader.result as string;
          onRecord(base64data);
        };
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (err) {
      console.error('Error accessing microphone:', err);
      alert('Microphone access denied or not available.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
    }
  };

  const reset = () => {
    setAudioUrl(null);
    onRecord('');
  };

  return (
    <div className="p-6 border-4 border-black bg-white rounded-3xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex flex-col gap-4">
      <div className="flex justify-between items-center">
        <span className="font-black text-[10px] uppercase tracking-widest opacity-60">{label}</span>
        {audioUrl && (
          <button onClick={reset} className="text-bento-red hover:scale-110 transition-transform">
            <Trash2 size={18} />
          </button>
        )}
      </div>

      <div className="flex items-center gap-4">
        {!audioUrl ? (
          <button
            onClick={isRecording ? stopRecording : startRecording}
            className={`flex-1 py-4 flex items-center justify-center gap-3 font-black uppercase text-sm border-4 border-black rounded-2xl transition-all ${
              isRecording 
                ? 'bg-bento-red text-white animate-pulse' 
                : 'bg-bento-yellow text-black hover:bg-yellow-300'
            } shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:shadow-none active:translate-x-[1px] active:translate-y-[1px]`}
          >
            {isRecording ? <Square size={20} fill="currentColor" /> : <Mic size={20} />}
            {isRecording ? 'Stop Recording' : 'Record Msg'}
          </button>
        ) : (
          <div className="flex-1 flex gap-2">
             <audio src={audioUrl} controls className="w-full h-8" />
          </div>
        )}
      </div>
      
      {isRecording && (
        <div className="flex items-center gap-2 text-[10px] font-black text-bento-red uppercase tracking-widest">
          <div className="w-2 h-2 bg-bento-red rounded-full animate-ping" />
          Broadcasting Wisdom...
        </div>
      )}
    </div>
  );
}
