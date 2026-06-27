const API_BASE = "/api";

function getUserId(): string {
  let userId = localStorage.getItem("career_user_id");
  if (!userId) {
    userId = crypto.randomUUID();
    localStorage.setItem("career_user_id", userId);
  }
  return userId;
}

function userHeaders(extra?: Record<string, string>): Record<string, string> {
  return {
    "X-User-Id": getUserId(),
    ...extra,
  };
}

// --- Skills API ---
export async function getSkillGapHistory(): Promise<any[]> {
  const res = await fetch(`${API_BASE}/skills/history`, { headers: userHeaders() });
  if (!res.ok) throw new Error("Failed to get skill history");
  return res.json();
}

export async function analyzeSkillGap(targetCareer: string, currentSkillsText?: string): Promise<any> {
  const res = await fetch(`${API_BASE}/skills/gap-analysis`, {
    method: "POST",
    headers: userHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify({ targetCareer, currentSkillsText }),
  });
  if (!res.ok) throw new Error("Failed to analyze skills");
  return res.json();
}

// --- Career Comparison API ---
export async function getComparisonHistory(): Promise<any[]> {
  const res = await fetch(`${API_BASE}/careers/compare-history`, { headers: userHeaders() });
  if (!res.ok) throw new Error("Failed to get comparison history");
  return res.json();
}

export async function compareCareers(careerA: string, careerB: string): Promise<any> {
  const res = await fetch(`${API_BASE}/careers/compare`, {
    method: "POST",
    headers: userHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify({ careerA, careerB }),
  });
  if (!res.ok) throw new Error("Failed to compare careers");
  return res.json();
}

// --- Resume API ---
export async function getResumeHistory(): Promise<any[]> {
  const res = await fetch(`${API_BASE}/resume/history`, { headers: userHeaders() });
  if (!res.ok) throw new Error("Failed to get resume history");
  return res.json();
}

export async function analyzeResume(resumeText: string): Promise<any> {
  const res = await fetch(`${API_BASE}/resume/analyze`, {
    method: "POST",
    headers: userHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify({ resumeText }),
  });
  if (!res.ok) throw new Error("Failed to analyze resume");
  return res.json();
}
