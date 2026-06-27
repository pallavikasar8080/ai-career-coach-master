import { Router } from "express";
import { google } from "@ai-sdk/google";
import { generateObject } from "ai";
import { z } from "zod";
import { getOrCreateUser, insertSkillGapRun, getSkillGapHistory } from "../db.js";

const router = Router();

const skillGapSchema = z.object({
  currentSkills: z.array(z.object({
    name: z.string(),
    level: z.number(),
  })),
  requiredSkills: z.array(z.object({
    name: z.string(),
    importance: z.number(),
    gap: z.number(),
  })),
  recommendations: z.array(z.object({
    skill: z.string(),
    action: z.string(),
    resource: z.string(),
    timeline: z.string(),
    priority: z.enum(["high", "medium", "low"]),
  })),
  overallReadiness: z.number().min(0).max(100),
});

// GET /api/skills/history
router.get("/skills/history", (req, res) => {
  const history = getSkillGapHistory(res.locals.userId);
  res.json(history.map(run => ({
    id: run.id,
    targetCareer: run.target_career,
    currentSkills: run.current_skills,
    createdAt: run.created_at,
    result: JSON.parse(run.result_json)
  })));
});

// POST /api/skills/gap-analysis
router.post("/skills/gap-analysis", async (req, res) => {
  try {
    const { targetCareer, currentSkillsText } = req.body as { targetCareer: string, currentSkillsText?: string };
    if (!targetCareer) {
      res.status(400).json({ error: "Target career is required" });
      return;
    }

    const result = await generateObject({
      model: google("gemini-2.5-flash"),
      schema: skillGapSchema,
      prompt: `Analyze the skill gap for someone aiming to become a: ${targetCareer}

User's current profile or stated skills:
${currentSkillsText || "None provided. Assume beginner starting from scratch."}

Provide:
1. Identifying their current skills and assigning an estimated level (0-100) based on their text. If they provided none, output empty or very low scores.
2. Required skills for ${targetCareer} with importance (0-100) and gap (0-100, where 0 = no gap)
3. Specific recommendations for each gap with action, resource, timeline, and priority.
4. Overall readiness score (0-100) for this career based on their profile.`,
    });

    const user = getOrCreateUser(res.locals.userId);
    const runId = crypto.randomUUID();

    insertSkillGapRun({
      id: runId,
      user_id: user.id,
      target_career: targetCareer,
      current_skills: currentSkillsText || "",
      result_json: JSON.stringify(result.object),
      created_at: Date.now(),
    });

    res.json({ id: runId, targetCareer, result: result.object });
  } catch (error: any) {
    console.error("Error in gap analysis:", error);
    res.status(500).json({ error: "Failed to analyze skill gaps" });
  }
});

export default router;
