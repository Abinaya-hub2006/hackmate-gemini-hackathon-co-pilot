
import React, { useState } from 'react';
import { Card, Button, LoadingSpinner } from './Shared';
import { generateMVPPlan } from '../services/geminiService';
import { MVPPlan } from '../types';
import { Sparkles, Users, Target, Rocket, Clock, Zap } from 'lucide-react';

interface PlannerProps {
  onIdeaChange: (idea: string) => void;
}

export function Planner({ onIdeaChange }: PlannerProps) {
  const [idea, setIdea] = useState(localStorage.getItem('hackmate_idea') || '');
  const [plan, setPlan] = useState<MVPPlan | null>(null);
  const [loading, setLoading] = useState(false);

  const handleGenerate = async () => {
    if (!idea.trim()) return;
    setLoading(true);
    try {
      onIdeaChange(idea);
      const result = await generateMVPPlan(idea);
      setPlan(result);
    } catch (error) {
      console.error(error);
      alert("Failed to generate plan.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-10">
      <div className="text-center space-y-3">
        <h2 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-cyan-400 to-emerald-400 tracking-tight">
          Blueprint Your MVP
        </h2>
        <p className="text-slate-400 font-medium max-w-lg mx-auto">Skip the whiteboard. Gemini translates your vision into a roadmap.</p>
      </div>

      <Card className="max-w-3xl mx-auto border-indigo-500/20 shadow-2xl shadow-indigo-500/5">
        <div className="space-y-6">
          <div className="space-y-3">
            <label className="block text-xs font-black text-slate-500 uppercase tracking-widest">The Core Vision</label>
            <textarea
              value={idea}
              onChange={(e) => setIdea(e.target.value)}
              placeholder="e.g., A mobile app that uses Gemini to detect fake news in WhatsApp screenshots..."
              className="w-full h-40 bg-slate-950 border border-slate-800 rounded-2xl p-5 text-slate-100 placeholder:text-slate-800 focus:ring-2 focus:ring-indigo-600 focus:border-transparent transition-all outline-none resize-none font-medium leading-relaxed"
            />
          </div>
          <Button onClick={handleGenerate} disabled={loading || !idea.trim()} className="w-full h-14 text-lg">
            {loading ? <LoadingSpinner message="Architecting Project..." /> : <><Sparkles size={20} /> Generate Blueprint</>}
          </Button>
        </div>
      </Card>

      {plan && !loading && (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 animate-in fade-in slide-in-from-bottom-8 duration-500">
          <Card className="md:col-span-5 space-y-4">
            <h3 className="flex items-center gap-2 text-indigo-400 font-black uppercase text-xs tracking-widest">
              <Target size={16} /> The Problem
            </h3>
            <p className="text-slate-200 leading-relaxed font-medium italic">"{plan.problemStatement}"</p>
          </Card>

          <Card className="md:col-span-7 space-y-4">
            <h3 className="flex items-center gap-2 text-indigo-400 font-black uppercase text-xs tracking-widest">
              <Users size={16} /> Market Entry Points
            </h3>
            <div className="flex flex-wrap gap-2">
              {plan.targetUsers.map((user, i) => (
                <div key={i} className="px-4 py-2 bg-slate-950/80 border border-slate-800 rounded-xl text-slate-300 text-sm font-semibold flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 shadow-[0_0_8px_rgba(99,102,241,0.5)]" />
                  {user}
                </div>
              ))}
            </div>
          </Card>

          <Card className="md:col-span-12 grid grid-cols-1 md:grid-cols-2 gap-10">
            <div className="space-y-6">
              <h3 className="flex items-center gap-2 text-indigo-400 font-black uppercase text-xs tracking-widest">
                <Rocket size={16} /> MVP Features
              </h3>
              <div className="space-y-3">
                {plan.mvpScope.map((item, i) => (
                  <div key={i} className="flex gap-4 items-start p-4 bg-indigo-500/5 border border-indigo-500/10 rounded-2xl">
                    <span className="font-black text-indigo-500/50">0{i+1}</span>
                    <p className="text-slate-200 text-sm font-bold leading-tight">{item}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="space-y-6">
              <h3 className="flex items-center gap-2 text-cyan-400 font-black uppercase text-xs tracking-widest">
                <Zap size={16} /> Technical Stack
              </h3>
              <div className="flex flex-wrap gap-3">
                {plan.techStack.map((tech, i) => (
                  <span key={i} className="px-5 py-2.5 bg-cyan-950/30 text-cyan-300 border border-cyan-500/20 rounded-2xl text-xs font-black shadow-lg shadow-cyan-950/20">
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          </Card>

          <div className="md:col-span-12 space-y-6">
            <h3 className="flex items-center gap-2 text-slate-500 font-black uppercase text-xs tracking-[0.3em] px-2">
              <Clock size={16} /> Execution Timeline
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {plan.timeline.map((phase, i) => (
                <Card key={i} className={`relative overflow-hidden group border-slate-800 hover:border-indigo-500/40 transition-all duration-500 ${i === 0 ? 'bg-slate-900/80 ring-1 ring-indigo-500/20' : ''}`}>
                  <div className="absolute top-0 right-0 p-3 text-[10px] font-black text-slate-800 uppercase tracking-widest bg-slate-950 border-l border-b border-slate-800 rounded-bl-xl group-hover:text-indigo-400 transition-colors">
                    T+{phase.hours}H
                  </div>
                  <h4 className="font-black text-slate-100 flex items-center gap-2 mb-4 pr-12">
                    <div className="w-2 h-2 rounded-full bg-indigo-500" /> {phase.phase}
                  </h4>
                  <ul className="space-y-3">
                    {phase.tasks.map((task, j) => (
                      <li key={j} className="text-xs text-slate-400 flex gap-3 font-medium leading-relaxed">
                        <span className="text-indigo-500/50 font-black">•</span> {task}
                      </li>
                    ))}
                  </ul>
                </Card>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
