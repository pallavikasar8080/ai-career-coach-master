import React, { useState, useEffect } from "react";
import {
  View,
  NavigationState,
  SkillGapHistoryItem,
  ComparisonHistoryItem,
  ResumeHistoryItem,
  SkillGapAnalysis,
  CareerComparison,
  ResumeAnalysis,
} from "./types";
import {
  getSkillGapHistory,
  analyzeSkillGap,
  getComparisonHistory,
  compareCareers,
  getResumeHistory,
  analyzeResume,
} from "./services/api";
import {
  Target,
  BarChart3,
  Upload,
  ChevronRight,
  Sparkles,
  Loader2,
  CheckCircle,
  AlertCircle,
  Menu,
  FileText,
  Home,
  Clock,
} from "./components/icons";
import ThemeToggle from "./components/ThemeToggle";
import RadarChart from "./components/charts/RadarChart";
import MatchBar from "./components/charts/MatchBar";
import SalaryRange from "./components/charts/SalaryRange";
import DemandGauge from "./components/charts/DemandGauge";
import ProgressRing from "./components/charts/ProgressRing";

interface SkillTagProps {
  skill: string;
  color?: string;
}

const SkillTag: React.FC<SkillTagProps> = ({ skill, color = "teal" }) => {
  const colorMap: Record<string, string> = {
    teal: "bg-teal-100 text-teal-800 dark:bg-teal-900/30 dark:text-teal-300",
    emerald: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300",
    amber: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300",
  };
  return (
    <span className={`px-2 py-1 rounded-md text-xs font-medium ${colorMap[color] || colorMap.teal}`}>
      {skill}
    </span>
  );
};

const LoadingSpinner: React.FC<{ text?: string }> = ({ text = "Loading..." }) => (
  <div className="flex flex-col items-center justify-center p-12">
    <Loader2 className="w-8 h-8 text-amber-500 animate-spin mb-4" />
    <p className="text-slate-500 font-medium animate-pulse">{text}</p>
  </div>
);

// --- Component: Skill Gap ---

const SkillGapService: React.FC<{
  initialData?: SkillGapHistoryItem;
  onRunComplete: () => void;
}> = ({ initialData, onRunComplete }) => {
  const [target, setTarget] = useState(initialData?.targetCareer || "");
  const [current, setCurrent] = useState(initialData?.currentSkills || "");
  const [result, setResult] = useState<SkillGapAnalysis | null>(initialData?.result || null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (initialData) {
      setTarget(initialData.targetCareer);
      setCurrent(initialData.currentSkills);
      setResult(initialData.result);
    } else {
      setTarget("");
      setCurrent("");
      setResult(null);
    }
  }, [initialData]);

  const handleRun = async () => {
    if (!target) return;
    setLoading(true);
    setResult(null);
    try {
      const data = await analyzeSkillGap(target, current);
      setResult(data.result);
      onRunComplete();
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

  const priorityColors = {
    high: "border-red-300 bg-red-50 dark:border-red-800 dark:bg-red-900/20",
    medium: "border-amber-300 bg-amber-50 dark:border-amber-800 dark:bg-amber-900/20",
    low: "border-emerald-300 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-900/20",
  };

  return (
    <div className="space-y-6 animate-fade-in-up">
      <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Skill Gap Analysis</h1>
      
      {/* Form */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 flex flex-col gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Target Career Role *</label>
          <input
            type="text"
            className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
            placeholder="e.g. Senior Data Scientist"
            value={target}
            onChange={(e) => setTarget(e.target.value)}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Your Current Profile (Optional)</label>
          <textarea
            className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white h-24 resize-none"
            placeholder="Paste your current role, brief skills, or background..."
            value={current}
            onChange={(e) => setCurrent(e.target.value)}
          />
        </div>
        <button
          onClick={handleRun}
          disabled={!target.trim() || loading}
          className="mt-2 self-end px-6 py-3 bg-gradient-to-r from-amber-500 to-emerald-500 text-white font-medium rounded-xl disabled:opacity-50 flex items-center gap-2"
        >
          {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
          Analyze Gap
        </button>
      </div>

      {loading && <LoadingSpinner text="AI is building your upskilling roadmap..." />}

      {/* Result */}
      {result && !loading && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 flex flex-col items-center">
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">Overall Readiness Score</h3>
            <ProgressRing percentage={result.overallReadiness} size={150} strokeWidth={12} label="Readiness" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6">
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">Skill Comparison Radar</h3>
              <div className="flex justify-center mt-8">
                <RadarChart
                  axes={result.requiredSkills.map(s => s.name)}
                  values={result.requiredSkills.map(s => Math.max(0, s.importance - s.gap))}
                  overlayValues={result.requiredSkills.map(s => s.importance)}
                  size={320}
                />
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6">
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">Current Skills Estimated</h3>
              {result.currentSkills.length > 0 ? (
                <div className="space-y-3">
                  {result.currentSkills.map((s, i) => (
                    <div key={i}>
                      <div className="flex justify-between mb-1">
                        <span className="text-sm font-medium text-slate-700 dark:text-slate-300">{s.name}</span>
                        <span className="text-sm text-slate-500">{s.level}%</span>
                      </div>
                      <div className="h-2 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                        <div className="h-full bg-amber-500" style={{ width: `${s.level}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-slate-500">No current skills detected.</p>
              )}
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6">
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">Actionable Roadmap</h3>
            <div className="space-y-3">
              {result.recommendations.map((rec, i) => (
                <div key={i} className={`p-4 rounded-xl border-2 ${priorityColors[rec.priority]}`}>
                  <div className="flex justify-between items-start mb-2">
                    <h4 className="font-semibold text-slate-900 dark:text-white">{rec.skill}</h4>
                    <span className="text-xs uppercase font-bold tracking-wider text-slate-500 dark:text-slate-400">{rec.priority} PRIORITY</span>
                  </div>
                  <p className="text-sm text-slate-700 dark:text-slate-300 mb-3">{rec.action}</p>
                  <div className="flex flex-wrap gap-4 text-xs font-medium text-slate-500">
                    <span className="bg-white/50 dark:bg-black/20 px-2 py-1 rounded">📘 {rec.resource}</span>
                    <span className="bg-white/50 dark:bg-black/20 px-2 py-1 rounded">⏱️ {rec.timeline}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// --- Component: Compare ---

const CompareService: React.FC<{
  initialData?: ComparisonHistoryItem;
  onRunComplete: () => void;
}> = ({ initialData, onRunComplete }) => {
  const [careerA, setCareerA] = useState(initialData?.careerA || "");
  const [careerB, setCareerB] = useState(initialData?.careerB || "");
  const [result, setResult] = useState<CareerComparison | null>(initialData?.result || null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (initialData) {
      setCareerA(initialData.careerA);
      setCareerB(initialData.careerB);
      setResult(initialData.result);
    } else {
      setCareerA("");
      setCareerB("");
      setResult(null);
    }
  }, [initialData]);

  const handleRun = async () => {
    if (!careerA || !careerB) return;
    setLoading(true);
    setResult(null);
    try {
      const data = await compareCareers(careerA, careerB);
      setResult(data.result);
      onRunComplete();
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

  return (
    <div className="space-y-6 animate-fade-in-up">
      <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Career Comparator</h1>
      
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 flex flex-col md:flex-row gap-4 items-center">
        <input
          type="text"
          className="flex-1 w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
          placeholder="Path A (e.g. UX Designer)"
          value={careerA}
          onChange={(e) => setCareerA(e.target.value)}
        />
        <span className="font-bold text-slate-400">VS</span>
        <input
          type="text"
          className="flex-1 w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
          placeholder="Path B (e.g. Product Manager)"
          value={careerB}
          onChange={(e) => setCareerB(e.target.value)}
        />
        <button
          onClick={handleRun}
          disabled={!careerA.trim() || !careerB.trim() || loading}
          className="px-6 py-3 bg-gradient-to-r from-amber-500 to-emerald-500 text-white font-medium rounded-xl disabled:opacity-50"
        >
          {loading ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : "Compare"}
        </button>
      </div>

      {loading && <LoadingSpinner text="AI is evaluating outcomes..." />}

      {result && !loading && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {result.comparison.map((comp, i) => (
              <div key={i} className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
                <h3 className="text-xl font-bold text-slate-900 dark:text-white border-b border-slate-200 dark:border-slate-800 pb-2">{comp.careerTitle}</h3>
                <SalaryRange min={comp.salary.min} max={comp.salary.max} label="Salary" />
                <DemandGauge score={comp.demandScore} />
                
                <div>
                  <h4 className="text-sm font-semibold text-emerald-600 mb-1">Pros</h4>
                  <ul className="text-sm text-slate-600 dark:text-slate-400 space-y-1">
                    {comp.pros.map((p, j) => <li key={j} className="flex gap-2"><CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" /> {p}</li>)}
                  </ul>
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-red-600 mb-1">Cons</h4>
                  <ul className="text-sm text-slate-600 dark:text-slate-400 space-y-1">
                    {comp.cons.map((c, j) => <li key={j} className="flex gap-2"><AlertCircle className="w-4 h-4 text-red-500 shrink-0" /> {c}</li>)}
                  </ul>
                </div>
                
                <div className="pt-2">
                  <h4 className="text-sm font-semibold text-teal-600 mb-2">Unique Skills Required</h4>
                  <div className="flex flex-wrap gap-1">
                    {comp.skillsUnique.map((s, j) => <SkillTag key={j} skill={s} color="amber" />)}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-gradient-to-r from-teal-500/10 to-emerald-500/10 rounded-2xl p-6 border border-teal-200/50 dark:border-teal-800/50">
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-teal-500" /> Verdict
            </h3>
            <p className="text-slate-700 dark:text-slate-300 leading-relaxed">{result.verdict}</p>
          </div>
        </div>
      )}
    </div>
  );
};

// --- Component: Resume ---

const ResumeService: React.FC<{
  initialData?: ResumeHistoryItem;
  onRunComplete: () => void;
}> = ({ initialData, onRunComplete }) => {
  const [resumeText, setResumeText] = useState(initialData?.result?.summary ? "Using saved resume..." : "");
  const [result, setResult] = useState<ResumeAnalysis | null>(initialData?.result || null);
  const [loading, setLoading] = useState(false);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    if (initialData) {
      setResumeText("Using saved resume logic...");
      setResult(initialData.result);
    } else {
      setResumeText("");
      setResult(null);
    }
  }, [initialData]);

  const handleRun = async () => {
    if (resumeText.trim().length < 50) return;
    setLoading(true);
    setResult(null);
    try {
      const data = await analyzeResume(resumeText);
      setResult(data.result);
      onRunComplete();
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file && file.type === "text/plain") {
      const reader = new FileReader();
      reader.onload = (ev) => setResumeText(ev.target?.result as string || "");
      reader.readAsText(file);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in-up">
      <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Resume Upskill Analyzer</h1>

      {!initialData && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6">
          <div
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors ${dragging ? "border-amber-500 bg-amber-50 dark:bg-amber-900/20" : "border-slate-300 dark:border-slate-700"}`}
          >
            <Upload className="w-8 h-8 mx-auto text-slate-400 mb-2" />
            <p className="text-slate-500 mb-2 text-sm">Drag & drop a .txt resume, or paste text below</p>
            <textarea
              value={resumeText}
              onChange={(e) => setResumeText(e.target.value)}
              placeholder="Paste your resume text here..."
              className="w-full h-32 mt-4 p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white resize-none"
            />
          </div>
          <div className="flex justify-end mt-4">
            <button
              onClick={handleRun}
              disabled={resumeText.trim().length < 50 || loading}
              className="px-6 py-3 bg-gradient-to-r from-amber-500 to-emerald-500 text-white font-medium rounded-xl flex items-center gap-2 disabled:opacity-50"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
              Analyze Resume
            </button>
          </div>
        </div>
      )}

      {loading && <LoadingSpinner text="Extracting domains and predicting career trajectories..." />}

      {result && !loading && (
        <div className="space-y-6">
          <div className="bg-gradient-to-r from-amber-500/10 to-emerald-500/10 rounded-2xl p-6 border border-amber-200/50 dark:border-amber-800/50">
            <div className="inline-flex items-center px-3 py-1 bg-amber-100 dark:bg-amber-900/30 text-amber-800 dark:text-amber-300 rounded-full text-sm font-bold tracking-widest uppercase mb-4">
              {result.experienceLevel} Level
            </div>
            <p className="text-slate-700 dark:text-slate-300 text-lg leading-relaxed">{result.summary}</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6">
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">Upward Mobility Trajectory</h3>
              <p className="text-sm text-slate-500 mb-4">Based on your skills, you naturally align with:</p>
              <div className="flex flex-wrap gap-2">
                {result.suggestedCareers.map((c, i) => <SkillTag key={i} skill={c} color="teal" />)}
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6">
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">Core Domains Detected</h3>
              <div className="flex flex-wrap gap-2">
                {result.domains.map((d, i) => <SkillTag key={i} skill={d} color="amber" />)}
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6">
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">Upskill Advice to Grow</h3>
            <ul className="space-y-3">
              {result.upskillAdvice.map((advice, i) => (
                <li key={i} className="flex gap-3 text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl">
                  <TrendingUp className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                  <span>{advice}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};

// --- Main App ---

const App: React.FC = () => {
  const [isDark, setIsDark] = useState(() => {
    if (typeof window !== "undefined") return window.matchMedia("(prefers-color-scheme: dark)").matches;
    return false;
  });

  const [nav, setNav] = useState<NavigationState>({ view: "landing", params: {} });
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Histories
  const [skillHistory, setSkillHistory] = useState<SkillGapHistoryItem[]>([]);
  const [compareHistory, setCompareHistory] = useState<ComparisonHistoryItem[]>([]);
  const [resumeHistory, setResumeHistory] = useState<ResumeHistoryItem[]>([]);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
  }, [isDark]);

  const loadHistories = async () => {
    try {
      const [sh, ch, rh] = await Promise.all([
        getSkillGapHistory(),
        getComparisonHistory(),
        getResumeHistory(),
      ]);
      setSkillHistory(sh);
      setCompareHistory(ch);
      setResumeHistory(rh);
    } catch (e) {
      console.error("Failed to load histories", e);
    }
  };

  // Initial load
  useEffect(() => {
    loadHistories();
  }, []);

  const navigate = (view: View, params: Record<string, string> = {}, historyId?: string) => {
    setNav({ view, params, historyId });
    setSidebarOpen(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex">
      {/* Sidebar Overlay */}
      {sidebarOpen && <div className="fixed inset-0 bg-black/30 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />}
      
      {/* Sidebar */}
      <aside className={`fixed lg:static inset-y-0 left-0 z-50 w-72 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 transform transition-transform duration-200 flex flex-col ${sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}>
        <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center shrink-0">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <h1 className="font-bold text-lg text-slate-900 dark:text-white cursor-pointer" onClick={() => navigate("landing")}>Career Tools</h1>
        </div>
        
        <div className="overflow-y-auto flex-1 p-4 space-y-6">
          <button onClick={() => navigate("landing")} className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium ${nav.view === "landing" ? "bg-slate-100 dark:bg-slate-800 text-emerald-600 dark:text-emerald-400" : "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50"}`}>
            <Home className="w-4 h-4" /> Home Dashboard
          </button>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-2">
              <Target className="w-3 h-3" /> Skill Gaps
            </h3>
            <div className="space-y-1">
              <button onClick={() => navigate("skill-gap")} className="w-full text-left px-3 py-1.5 text-sm text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 rounded-md">+ New Analysis</button>
              {skillHistory.map(h => (
                <button key={h.id} onClick={() => navigate("skill-gap", {}, h.id)} className={`w-full text-left px-3 py-1.5 text-sm rounded-md truncate ${nav.historyId === h.id ? "bg-slate-100 dark:bg-slate-800 font-medium text-slate-900 dark:text-white" : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"}`}>
                  <Clock className="w-3 h-3 inline mr-1 opacity-50" /> {h.targetCareer}
                </button>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-2">
              <BarChart3 className="w-3 h-3" /> Comparisons
            </h3>
            <div className="space-y-1">
              <button onClick={() => navigate("compare")} className="w-full text-left px-3 py-1.5 text-sm text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 rounded-md">+ New Comparison</button>
              {compareHistory.map(h => (
                <button key={h.id} onClick={() => navigate("compare", {}, h.id)} className={`w-full text-left px-3 py-1.5 text-sm rounded-md truncate ${nav.historyId === h.id ? "bg-slate-100 dark:bg-slate-800 font-medium text-slate-900 dark:text-white" : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"}`}>
                  <Clock className="w-3 h-3 inline mr-1 opacity-50" /> {h.careerA} vs {h.careerB}
                </button>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-2">
              <FileText className="w-3 h-3" /> Resumes
            </h3>
            <div className="space-y-1">
              <button onClick={() => navigate("resume")} className="w-full text-left px-3 py-1.5 text-sm text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 rounded-md">+ New Evaluation</button>
              {resumeHistory.map(h => (
                <button key={h.id} onClick={() => navigate("resume", {}, h.id)} className={`w-full text-left px-3 py-1.5 text-sm rounded-md truncate ${nav.historyId === h.id ? "bg-slate-100 dark:bg-slate-800 font-medium text-slate-900 dark:text-white" : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"}`}>
                  <Clock className="w-3 h-3 inline mr-1 opacity-50" /> {new Date(h.createdAt).toLocaleDateString()}
                </button>
              ))}
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800">
              <Menu className="w-5 h-5" />
            </button>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white capitalize">{nav.view.replace("-", " ")}</h2>
          </div>
          <ThemeToggle isDark={isDark} toggle={() => setIsDark(!isDark)} />
        </header>

        <div className="flex-1 p-6 max-w-5xl mx-auto w-full">
          {nav.view === "landing" && (
            <div className="flex flex-col items-center justify-center pt-12 animate-fade-in-up text-center">
              <div className="inline-flex items-center justify-center p-3 bg-emerald-100 dark:bg-emerald-900/30 rounded-2xl mb-6">
                <Sparkles className="w-8 h-8 text-emerald-600 dark:text-emerald-400" />
              </div>
              <h1 className="text-4xl md:text-5xl font-bold text-slate-900 dark:text-white mb-4">AI Career Services</h1>
              <p className="text-lg text-slate-500 max-w-2xl mb-12">Select an intelligent tool below to guide your next career move. All generations are saved locally to your history.</p>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-4xl">
                <div onClick={() => navigate("skill-gap")} className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-200 dark:border-slate-800 hover:border-emerald-300 dark:hover:border-emerald-700 hover:shadow-xl hover:-translate-y-1 transition-all cursor-pointer group text-left">
                  <Target className="w-8 h-8 text-emerald-500 mb-4 group-hover:scale-110 transition-transform" />
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Skill Gap</h3>
                  <p className="text-slate-500 text-sm mb-4">Input your target role and get a custom roadmap detailing exactly what skills you're missing.</p>
                  <span className="text-emerald-600 text-sm font-medium flex items-center gap-1 group-hover:gap-2 transition-all">Launch <ChevronRight className="w-4 h-4" /></span>
                </div>
                
                <div onClick={() => navigate("compare")} className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-200 dark:border-slate-800 hover:border-amber-300 dark:hover:border-amber-700 hover:shadow-xl hover:-translate-y-1 transition-all cursor-pointer group text-left">
                  <BarChart3 className="w-8 h-8 text-amber-500 mb-4 group-hover:scale-110 transition-transform" />
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Compare Paths</h3>
                  <p className="text-slate-500 text-sm mb-4">Torn between two roles? See a side-by-side data comparison of demand, salary, and pros/cons.</p>
                  <span className="text-amber-600 text-sm font-medium flex items-center gap-1 group-hover:gap-2 transition-all">Launch <ChevronRight className="w-4 h-4" /></span>
                </div>

                <div onClick={() => navigate("resume")} className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-200 dark:border-slate-800 hover:border-blue-300 dark:hover:border-blue-700 hover:shadow-xl hover:-translate-y-1 transition-all cursor-pointer group text-left">
                  <FileText className="w-8 h-8 text-blue-500 mb-4 group-hover:scale-110 transition-transform" />
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Resume Grow</h3>
                  <p className="text-slate-500 text-sm mb-4">Paste your resume and AI will map your upward trajectory and extract your actual skill levels.</p>
                  <span className="text-blue-600 text-sm font-medium flex items-center gap-1 group-hover:gap-2 transition-all">Launch <ChevronRight className="w-4 h-4" /></span>
                </div>
              </div>
            </div>
          )}

          {nav.view === "skill-gap" && (
            <SkillGapService key={nav.historyId || "new"} initialData={skillHistory.find(h => h.id === nav.historyId)} onRunComplete={loadHistories} />
          )}

          {nav.view === "compare" && (
            <CompareService key={nav.historyId || "new"} initialData={compareHistory.find(h => h.id === nav.historyId)} onRunComplete={loadHistories} />
          )}

          {nav.view === "resume" && (
            <ResumeService key={nav.historyId || "new"} initialData={resumeHistory.find(h => h.id === nav.historyId)} onRunComplete={loadHistories} />
          )}
        </div>
      </main>
    </div>
  );
};

export default App;
