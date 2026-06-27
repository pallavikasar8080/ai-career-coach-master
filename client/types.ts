// New simplified types for 3 standalone tools
export type View = "landing" | "skill-gap" | "compare" | "resume";

export interface NavigationState {
  view: View;
  params: Record<string, string>;
  historyId?: string; // If viewing a past run
}

export interface SkillGapAnalysis {
  currentSkills: Array<{ name: string; level: number }>;
  requiredSkills: Array<{ name: string; importance: number; gap: number }>;
  recommendations: Array<{
    skill: string;
    action: string;
    resource: string;
    timeline: string;
    priority: "high" | "medium" | "low";
  }>;
  overallReadiness: number;
}

export interface CareerComparison {
  comparison: Array<{
    careerTitle: string;
    salary: { min: number; max: number; median: number };
    demandScore: number;
    growthOutlook: string;
    pros: string[];
    cons: string[];
    dayInLife: string;
    skillsOverlap: string[];
    skillsUnique: string[];
  }>;
  verdict: string;
}

export interface ResumeAnalysis {
  skills: Array<{ name: string; category: string; proficiency: number; yearsExperience?: number }>;
  experienceLevel: string;
  domains: string[];
  education: Array<{ degree: string; field: string }>;
  summary: string;
  suggestedCareers: string[];
  upskillAdvice: string[];
}

export interface SkillGapHistoryItem {
  id: string;
  targetCareer: string;
  currentSkills: string;
  createdAt: number;
  result: SkillGapAnalysis;
}

export interface ComparisonHistoryItem {
  id: string;
  careerA: string;
  careerB: string;
  createdAt: number;
  result: CareerComparison;
}

export interface ResumeHistoryItem {
  id: string;
  createdAt: number;
  result: ResumeAnalysis;
}
