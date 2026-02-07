
import React, { useState, useRef } from 'react';
import { Card, Button, LoadingSpinner, decodeBase64, decodeAudioData } from './Shared';
import { generatePitchAndDocs, generateSpeech } from '../services/geminiService';
import { PitchOutput } from '../types';
import { Rocket, FileText, Mic, Play, Check, Copy, Volume2, Square } from 'lucide-react';

interface PitchDocGenProps {
  projectIdea: string;
}

export function PitchDocGen({ projectIdea }: PitchDocGenProps) {
  const [idea, setIdea] = useState(projectIdea || '');
  const [context, setContext] = useState('');
  const [output, setOutput] = useState<PitchOutput | null>(null);
  const [loading, setLoading] = useState(false);
  const [ttsLoading, setTtsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'readme' | 'pitch' | 'demo'>('readme');
  const [copied, setCopied] = useState<string | null>(null);
  
  const audioContextRef = useRef<AudioContext | null>(null);
  const sourceNodeRef = useRef<AudioBufferSourceNode | null>(null);

  const handleGenerate = async () => {
    if (!idea.trim()) return;
    setLoading(true);
    try {
      const result = await generatePitchAndDocs(idea, context);
      setOutput(result);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSpeak = async () => {
    if (!output?.pitchScript) return;
    if (sourceNodeRef.current) {
      sourceNodeRef.current.stop();
      return;
    }
    setTtsLoading(true);
    try {
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      }
      const base64Audio = await generateSpeech(output.pitchScript);
      const audioBytes = decodeBase64(base64Audio);
      const audioBuffer = await decodeAudioData(audioBytes, audioContextRef.current, 24000, 1);
      const source = audioContextRef.current.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(audioContextRef.current.destination);
      source.onended = () => {
        sourceNodeRef.current = null;
        setTtsLoading(false);
      };
      source.start();
      sourceNodeRef.current = source;
    } catch (err) {
      console.error(err);
      setTtsLoading(false);
    }
  };

  const stopSpeak = () => {
    if (sourceNodeRef.current) {
      sourceNodeRef.current.stop();
      sourceNodeRef.current = null;
    }
    setTtsLoading(false);
  };

  const copy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className="space-y-8">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400">
          README + Pitch Assets
        </h2>
        <p className="text-slate-400">Transform implementation into a compelling narrative.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card className="lg:col-span-1 h-fit space-y-6 sticky top-24">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-bold text-slate-300 mb-2 uppercase tracking-widest text-[10px]">Project Goal</label>
              <input
                value={idea}
                onChange={(e) => setIdea(e.target.value)}
                placeholder="AwesomeAI Hack..."
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-purple-600 outline-none transition-all"
              />
            </div>
            <Button onClick={handleGenerate} disabled={loading || !idea.trim()} className="w-full bg-purple-600 hover:bg-purple-500">
              {loading ? <LoadingSpinner message="Writing docs..." /> : <><Rocket size={18} /> Generate Package</>}
            </Button>
          </div>
        </Card>

        <div className="lg:col-span-2 space-y-6">
          {output ? (
            <div className="animate-in fade-in slide-in-from-bottom-4 space-y-4">
              <div className="flex gap-2 p-1 bg-slate-900/80 rounded-2xl border border-slate-800">
                <button onClick={() => setActiveTab('readme')} className={`flex-1 py-3 rounded-xl text-sm font-bold transition-all ${activeTab === 'readme' ? 'bg-indigo-600 text-white' : 'text-slate-400'}`}>README</button>
                <button onClick={() => setActiveTab('pitch')} className={`flex-1 py-3 rounded-xl text-sm font-bold transition-all ${activeTab === 'pitch' ? 'bg-indigo-600 text-white' : 'text-slate-400'}`}>Pitch Script</button>
                <button onClick={() => setActiveTab('demo')} className={`flex-1 py-3 rounded-xl text-sm font-bold transition-all ${activeTab === 'demo' ? 'bg-indigo-600 text-white' : 'text-slate-400'}`}>Demo Flow</button>
              </div>

              {activeTab === 'readme' && (
                <Card className="p-0 overflow-hidden">
                  <div className="flex items-center justify-between px-6 py-3 border-b border-slate-800 bg-slate-900/40">
                    <span className="text-xs font-mono text-slate-500 uppercase">Markdown</span>
                    <button onClick={() => copy(output.readme, 'readme')} className="p-2 bg-slate-800 rounded-lg"><Copy size={16} /></button>
                  </div>
                  <pre className="text-xs md:text-sm text-slate-300 whitespace-pre-wrap font-mono leading-relaxed p-6">{output.readme}</pre>
                </Card>
              )}
              {activeTab === 'pitch' && (
                <Card className="bg-indigo-900/10 border-indigo-500/20">
                  <div className="p-4 space-y-4">
                    <p className="text-lg text-slate-200 leading-relaxed font-medium">{output.pitchScript}</p>
                    <Button onClick={ttsLoading ? stopSpeak : handleSpeak} variant="secondary">
                      {ttsLoading ? <Square size={16} /> : <Volume2 size={16} />} Speak Script
                    </Button>
                  </div>
                </Card>
              )}
            </div>
          ) : (
            <div className="py-32 border-2 border-dashed border-slate-800 rounded-3xl text-center text-slate-600">
               Materials will appear here.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
