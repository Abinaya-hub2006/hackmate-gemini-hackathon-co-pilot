
import React, { useState } from 'react';
import { Card, Button, LoadingSpinner } from './Shared';
import { evaluateProject } from '../services/geminiService';
import { JudgeScore, JudgePersona } from '../types';
import { Brain, Target, Palette, Zap, MessageSquare } from 'lucide-react';

interface JudgeModeProps {
  projectIdea: string;
}

export function JudgeMode({ projectIdea }: JudgeModeProps) {
  const [description, setDescription] = useState(projectIdea || '');
  const [evaluation, setEvaluation] = useState<JudgeScore | null>(null);
  const [loading, setLoading] = useState(false);
  const [persona, setPersona] = useState<JudgePersona>('Technical');

  const personas: { id: JudgePersona; label: string; icon: any; color: string }[] = [
    { id: 'Technical', label: 'Tech Lead', icon: Brain, color: 'text-blue-400' },
    { id: 'Business', label: 'Investor', icon: Target, color: 'text-emerald-400' },
    { id: 'Design', label: 'UX Expert', icon: Palette, color: 'text-pink-400' },
    { id: 'Brutal', label: 'VC Hardmode', icon: Zap, color: 'text-red-400' },
  ];

  const handleEvaluate = async () => {
    if (!description.trim()) return;
    setLoading(true);
    try {
      const result = await evaluateProject(description, persona);
      setEvaluation(result);
    } catch (err) {
      console.error(err);
      alert("Evaluation failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-400">
          Judge Mode Simulator
        </h2>
        <p className="text-slate-400">Get honest feedback from specialized personas.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl mx-auto">
        {personas.map((p) => (
          <button
            key={p.id}
            onClick={() => setPersona(p.id)}
            className={`flex items-center gap-3 p-4 rounded-2xl border transition-all ${persona === p.id ? 'bg-slate-900 border-indigo-500/50 shadow-lg shadow-indigo-500/10' : 'bg-slate-950/50 border-slate-800'}`}
          >
            <p.icon size={20} className={persona === p.id ? p.color : 'opacity-40'} />
            <span className={`font-bold ${persona === p.id ? 'text-white' : 'text-slate-500'}`}>{p.label}</span>
          </button>
        ))}
      </div>

      <Card className="max-w-3xl mx-auto border-blue-500/20 shadow-2xl shadow-blue-500/5">
        <div className="space-y-4">
          <label className="text-xs font-black text-slate-500 uppercase tracking-widest px-1">Project Details for Review</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe your implementation, features, and tech stack..."
            className="w-full h-40 bg-slate-950 border border-slate-800 rounded-2xl p-4 text-slate-100 outline-none focus:ring-2 focus:ring-blue-600 transition-all resize-none font-medium"
          />
          <Button onClick={handleEvaluate} disabled={loading || !description.trim()} className="w-full h-14 bg-blue-600 hover:bg-blue-500">
            {loading ? <LoadingSpinner message="Evaluating submission..." /> : 'Run Verdict'}
          </Button>
        </div>
      </Card>

      {evaluation && !loading && (
        <div className="max-w-5xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
           <Card className="bg-slate-900/50 border-blue-500/10">
              <h3 className="flex items-center gap-2 text-blue-400 font-bold uppercase text-xs mb-4">
                <MessageSquare size={16} /> Judge Feedback ({persona})
              </h3>
              <p className="text-slate-200 leading-relaxed italic text-lg font-medium">"{evaluation.feedback}"</p>
           </Card>
           
           <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                { label: 'Clarity', val: evaluation.clarity, color: 'from-blue-400 to-cyan-400' },
                { label: 'Feasibility', val: evaluation.feasibility, color: 'from-emerald-400 to-teal-400' },
                { label: 'Innovation', val: evaluation.innovation, color: 'from-purple-400 to-pink-400' },
              ].map((score) => (
                <Card key={score.label} className="text-center space-y-2">
                  <div className={`text-4xl font-black bg-clip-text text-transparent bg-gradient-to-br ${score.color}`}>
                    {score.val}/10
                  </div>
                  <div className="text-[10px] font-black uppercase text-slate-500 tracking-widest">{score.label}</div>
                </Card>
              ))}
           </div>
        </div>
      )}
    </div>
  );
}
