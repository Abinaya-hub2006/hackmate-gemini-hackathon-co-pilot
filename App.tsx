
import React, { useState, useEffect } from 'react';
import { AppTab } from './types';
import { Planner } from './components/Planner';
import { TaskSplitter } from './components/TaskSplitter';
import { ErrorAnalyzer } from './components/ErrorAnalyzer';
import { PitchDocGen } from './components/PitchDocGen';
import { JudgeMode } from './components/JudgeMode';

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('planner');
  const [projectIdea, setProjectIdea] = useState<string>(() => {
    try {
      return localStorage.getItem('hackmate_idea') || '';
    } catch (e) {
      return '';
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('hackmate_idea', projectIdea);
    } catch (e) {
      console.warn("LocalStorage access failed:", e);
    }
  }, [projectIdea]);

  const tabs: { id: AppTab; label: string; icon: string }[] = [
    { id: 'planner', label: 'Planner', icon: '💡' },
    { id: 'tasks', label: 'Team', icon: '👥' },
    { id: 'debugger', label: 'Debug', icon: '🐛' },
    { id: 'pitch', label: 'Pitch', icon: '🚀' },
    { id: 'judge', label: 'Judge', icon: '⚖️' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100 font-sans">
      <header className="sticky top-0 z-50 border-b border-slate-800/50 bg-slate-950/70 backdrop-blur-xl h-20 flex items-center">
        <div className="max-w-7xl mx-auto px-6 w-full flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-11 h-11 bg-indigo-600 rounded-2xl flex items-center justify-center font-black shadow-lg shadow-indigo-600/20">H</div>
            <h1 className="text-xl font-black tracking-tight">HackMate <span className="text-[10px] text-indigo-400 ml-1 font-mono uppercase">v3.1</span></h1>
          </div>
          <nav className="hidden lg:flex items-center gap-1.5 bg-slate-900/40 p-1.5 rounded-2xl border border-slate-800/60">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${activeTab === tab.id ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-500 hover:text-slate-200'}`}
              >
                <span className="mr-2 opacity-70">{tab.icon}</span>
                {tab.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto px-6 py-10 w-full">
        <div className="animate-in fade-in duration-700">
          {activeTab === 'planner' && <Planner onIdeaChange={setProjectIdea} />}
          {activeTab === 'tasks' && <TaskSplitter projectIdea={projectIdea} />}
          {activeTab === 'debugger' && <ErrorAnalyzer />}
          {activeTab === 'pitch' && <PitchDocGen projectIdea={projectIdea} />}
          {activeTab === 'judge' && <JudgeMode projectIdea={projectIdea} />}
        </div>
      </main>

      <footer className="py-8 text-center text-slate-600 text-[10px] font-black uppercase tracking-widest border-t border-slate-900/50 mt-auto">
        Built with Gemini 3 • Intelligence Accelerated
      </footer>
    </div>
  );
}
