
export type AppTab = 'planner' | 'tasks' | 'debugger' | 'pitch' | 'judge';

export type JudgePersona = 'Technical' | 'Business' | 'Design' | 'Brutal';

export interface MVPPlan {
  problemStatement: string;
  targetUsers: string[];
  mvpScope: string[];
  techStack: string[];
  timeline: { phase: string; hours: number; tasks: string[] }[];
}

export interface TeamMemberRole {
  role: string;
  memberId: number;
  tasks: string[];
  focus: string;
}

export interface ErrorFix {
  explanation: string;
  solution: string;
  command?: string;
  beginnerNote: string;
}

export interface PitchOutput {
  readme: string;
  pitchScript: string;
  demoFlow: string[];
}

export interface JudgeScore {
  clarity: number;
  feasibility: number;
  innovation: number;
  feedback: string;
  suggestions: string[];
}
