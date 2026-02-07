
import React, { useState } from 'react';
import { Card, Button, LoadingSpinner } from './Shared';
import { splitTasks } from '../services/geminiService';
import { TeamMemberRole } from '../types';
import { Users, User, CheckCircle2 } from 'lucide-react';

interface TaskSplitterProps {
  projectIdea: string;
}

export function TaskSplitter({ projectIdea }: TaskSplitterProps) {
  const [idea, setIdea] = useState(projectIdea || '');
  const [teamSize, setTeamSize] = useState(4);
  const [roles, setRoles] = useState<TeamMemberRole[]>([]);
  const [loading, setLoading] = useState(false);

  const handleSplit = async () => {
    if (!idea.trim()) return;
    setLoading(true);
    try {
      const result = await splitTasks(idea, teamSize);
      setRoles(result);
    } catch (error) {
      console.error(error);
      alert("Error splitting tasks.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-10">
      <div className="text-center space-y-3">
        <h2 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-400 tracking-tight">
          Divide & Conquer
        </h2>
        <p className="text-slate-400 font-medium">Auto-assign roles and tasks based on project complexity.</p>
      </div>

      <Card className="max-w-4xl mx-auto border-emerald-500/20 shadow-2xl shadow-emerald-500/5">
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="md:col-span-3 space-y-2">
              <label className="text-xs font-black text-slate-500 uppercase tracking-widest px-1">Project Objective</label>
              <input
                type="text"
                value={idea}
                onChange={(e) => setIdea(e.target.value)}
                placeholder="Briefly describe the hackathon goal..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3.5 outline-none focus:ring-2 focus:ring-emerald-500 transition-all font-medium"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-black text-slate-500 uppercase tracking-widest px-1">Engineers</label>
              <select
                value={teamSize}
                onChange={(e) => setTeamSize(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3.5 outline-none focus:ring-2 focus:ring-emerald-500 transition-all font-bold appearance-none cursor-pointer"
              >
                {[1, 2, 3, 4, 5, 6].map(n => (
                  <option key={n} value={n}>{n} {n === 1 ? 'Dev' : 'Devs'}</option>
                ))}
              </select>
            </div>
          </div>
          <Button onClick={handleSplit} disabled={loading || !idea.trim()} className="w-full h-14 bg-emerald-600 hover:bg-emerald-500">
            {loading ? <LoadingSpinner message="Optimizing workload..." /> : <><Users size={20} /> Deploy Workforce</>}
          </Button>
        </div>
      </Card>

      {roles.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-in fade-in slide-in-from-bottom-8 duration-500">
          {roles.map((role, i) => (
            <Card key={i} className="flex flex-col h-full border-emerald-500/10 hover:border-emerald-500/40 transition-all group overflow-hidden">
              <div className="flex items-center justify-between mb-6">
                <div className="bg-emerald-500/10 p-2.5 rounded-xl text-emerald-400 ring-1 ring-emerald-500/20">
                  <User size={22} />
                </div>
                <div className="px-3 py-1 bg-slate-950 border border-slate-800 rounded-full">
                  <span className="text-[10px] font-black text-slate-500 tracking-tighter uppercase">Squad Member {role.memberId}</span>
                </div>
              </div>
              <div className="mb-6">
                <h3 className="text-xl font-black text-white leading-tight mb-1">{role.role}</h3>
                <p className="text-xs text-emerald-500 font-black uppercase tracking-[0.2em]">{role.focus}</p>
              </div>
              <ul className="space-y-3">
                {role.tasks.map((task, j) => (
                  <li key={j} className="flex gap-3 text-sm text-slate-300 font-medium leading-snug">
                    <CheckCircle2 size={16} className="text-emerald-500 shrink-0 mt-0.5 shadow-sm shadow-emerald-500/20" />
                    {task}
                  </li>
                ))}
              </ul>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
