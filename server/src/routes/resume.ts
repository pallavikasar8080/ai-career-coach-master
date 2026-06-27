import { Router } from "express";
import { google } from "@ai-sdk/google";
import { generateObject } from "ai";
import { z } from "zod";
import { getOrCreateUser, insertResumeRun, getResumeHistory } from "../db.js";

const router = Router();

const resumeAnalysisSchema = z.object({
  skills: z.array(z.object({
    name: z.string(),
    category: z.enum(["Technical", "Soft", "Domain"]),
    proficiency: z.number().min(0).max(100),
    yearsExperience: z.number().optional(),
  })),
  experienceLevel: z.enum(["Entry", "Junior", "Mid", "Senior", "Lead", "Executive"]),
  domains: z.array(z.string()),
  education: z.array(z.object({
    degree: z.string(),
    field: z.string(),
  })),
  summary: z.string(),
  suggestedCareers: z.array(z.string()),
  upskillAdvice: z.array(z.string()),
});

// GET /api/resume/history
router.get("/resume/history", (req, res) => {
  const history = getResumeHistory(res.locals.userId);
  res.json(history.map(run => ({
    id: run.id,
    createdAt: run.created_at,
    result: JSON.parse(run.result_json)
  })));
});

// POST /api/resume/analyze
router.post("/resume/analyze", async (req, res) => {
  try {
    const { resumeText } = req.body as { resumeText: string };
    if (!resumeText || resumeText.trim().length < 50) {
      res.status(400).json({ error: "Please provide resume text (at least 50 characters)" });
      return;
    }

    const result = await generateObject({
      model: google("gemini-2.5-flash"),
      schema: resumeAnalysisSchema,
      prompt: `Analyze this resume and extract structured information, focusing on helping the user grow their career:

${resumeText}

Extract:
1. All skills (technical, soft, domain) with estimated proficiency (0-100)
2. Overall experience level
3. Industry domains
4. Education details
5. A summary of their profile
6. 3-5 suggested NEXT-STEP careers (upward mobility)
7. Specific upskill advice (3-4 points) on what they should learn next based on what's missing or what would unlock a higher salary in their obvious career trajectory.`,
    });

    const user = getOrCreateUser(res.locals.userId);
    const runId = crypto.randomUUID();

    insertResumeRun({
      id: runId,
      user_id: user.id,
      resume_text: resumeText,
      result_json: JSON.stringify(result.object),
      created_at: Date.now()
    });

    res.json({ id: runId, result: result.object });
  } catch (error: any) {
    console.error("Error analyzing resume:", error);
    res.status(500).json({ error: "Failed to analyze resume" });
  }
});

export default router;
