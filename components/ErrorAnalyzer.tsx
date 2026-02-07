
import React, { useState, useRef } from 'react';
import { Card, Button, LoadingSpinner } from './Shared';
import { analyzeError } from '../services/geminiService';
import { ErrorFix } from '../types';
import { Bug, Terminal, Camera, Send, FileCode, Check, Copy } from 'lucide-react';

export function ErrorAnalyzer() {
  const [errorText, setErrorText] = useState('');
  const [image, setImage] = useState<string | null>(null);
  const [fix, setFix] = useState<ErrorFix | null>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAnalyze = async () => {
    if (!errorText && !image) return;
    setLoading(true);
    try {
      const base64Data = image ? image.split(',')[1] : undefined;
      const result = await analyzeError(errorText, base64Data);
      setFix(result);
    } catch (err) {
      console.error(err);
      alert("Analysis failed.");
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-8">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-red-400 to-orange-400">
          Smart Error Explainer
        </h2>
        <p className="text-slate-400">Paste logs or upload terminal screenshots. Gemini 3 understands your pain.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        <Card className="space-y-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <label className="text-sm font-bold text-slate-300 flex items-center gap-2">
                <Terminal size={16} /> Error Log / Description
              </label>
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="text-xs text-orange-400 hover:text-orange-300 font-bold flex items-center gap-1 transition-colors"
              >
                <Camera size={14} /> {image ? 'Change Screenshot' : 'Upload Screenshot'}
              </button>
            </div>
            
            <textarea
              value={errorText}
              onChange={(e) => setErrorText(e.target.value)}
              placeholder="ModuleNotFoundError: No module named 'torch'..."
              className="w-full h-40 bg-slate-950 border border-slate-700 rounded-xl p-4 text-slate-100 font-mono text-sm resize-none focus:ring-2 focus:ring-orange-500 outline-none"
            />

            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="image/*"
              className="hidden"
            />

            {image && (
              <div className="relative group rounded-lg overflow-hidden border border-slate-700">
                <img src={image} alt="Error screenshot" className="w-full max-h-48 object-cover opacity-70 group-hover:opacity-100 transition-opacity" />
                <button 
                  onClick={() => setImage(null)}
                  className="absolute top-2 right-2 p-1 bg-red-600 rounded-full text-white hover:bg-red-500 shadow-lg"
                >
                  <Bug size={14} />
                </button>
              </div>
            )}

            <Button 
              onClick={handleAnalyze} 
              disabled={loading || (!errorText && !image)} 
              className="w-full bg-orange-600 hover:bg-orange-500 shadow-orange-500/20"
            >
              {loading ? <LoadingSpinner message="Consulting Gemini..." /> : <><Send size={18} /> Diagnose Problem</>}
            </Button>
          </div>
        </Card>

        <div className="space-y-6">
          {fix ? (
            <div className="animate-in fade-in slide-in-from-right-4 space-y-4">
              <Card className="border-l-4 border-l-red-500">
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">What happened?</h4>
                <p className="text-slate-200">{fix.explanation}</p>
              </Card>

              <Card className="border-l-4 border-l-emerald-500">
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">The Fix</h4>
                <p className="text-slate-200">{fix.solution}</p>
              </Card>

              {fix.command && (
                <Card className="bg-slate-950 border border-slate-800">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest">Run this command</h4>
                    <button 
                      onClick={() => copyToClipboard(fix.command!)}
                      className="text-slate-400 hover:text-white transition-colors"
                    >
                      {copied ? <Check size={14} className="text-emerald-500" /> : <Copy size={14} />}
                    </button>
                  </div>
                  <code className="block bg-slate-900 p-3 rounded-lg text-orange-400 font-mono text-sm border border-slate-800">
                    {fix.command}
                  </code>
                </Card>
              )}

              <Card className="bg-indigo-900/10 border-indigo-500/20">
                <h4 className="text-xs font-bold text-indigo-400 uppercase tracking-widest mb-1">Beginner-Friendly Note</h4>
                <p className="text-sm text-slate-300 italic">"{fix.beginnerNote}"</p>
              </Card>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-slate-600 space-y-4 py-20 border-2 border-dashed border-slate-800 rounded-3xl">
              <Bug size={48} className="opacity-20" />
              <p className="text-center px-8">Analysis results will appear here after you click diagnose.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
