import { Router } from "express";
import { google } from "@ai-sdk/google";
import { generateObject } from "ai";
import { z } from "zod";
import { getOrCreateUser, insertComparisonRun, getComparisonHistory } from "../db.js";

const router = Router();

const comparisonSchema = z.object({
  comparison: z.array(z.object({
    careerTitle: z.string(),
    salary: z.object({ min: z.number(), max: z.number(), median: z.number() }),
    demandScore: z.number(),
    growthOutlook: z.string(),
    pros: z.array(z.string()),
    cons: z.array(z.string()),
    dayInLife: z.string(),
    skillsOverlap: z.array(z.string()),
    skillsUnique: z.array(z.string()),
  })),
  verdict: z.string(),
});

// GET /api/careers/compare-history
router.get("/careers/compare-history", (req, res) => {
  const history = getComparisonHistory(res.locals.userId);
  res.json(history.map(run => ({
    id: run.id,
    careerA: run.career_a,
    careerB: run.career_b,
    createdAt: run.created_at,
    result: JSON.parse(run.result_json)
  })));
});

// POST /api/careers/compare
router.post("/careers/compare", async (req, res) => {
  try {
    const { careerA, careerB } = req.body as { careerA: string; careerB: string };
    if (!careerA || !careerB) {
      res.status(400).json({ error: "Provide both careerA and careerB to compare" });
      return;
    }

    const result = await generateObject({
      model: google("gemini-2.5-flash"),
      schema: comparisonSchema,
      prompt: `Compare these 2 career paths side-by-side:
1. ${careerA}
2. ${careerB}

For each career, provide:
- Realistic 2025 US salary range with median
- Market demand score (0-100)
- Growth outlook (High, Medium, Low)
- 3-5 pros and cons
- A "day in the life" summary (2-3 sentences)
- Skills that overlap with the OTHER career
- Skills unique to THIS career

End with a verdict recommending which might suit different types of people based on their preferences.`,
    });

    const user = getOrCreateUser(res.locals.userId);
    const runId = crypto.randomUUID();

    insertComparisonRun({
      id: runId,
      user_id: user.id,
      career_a: careerA,
      career_b: careerB,
      result_json: JSON.stringify(result.object),
      created_at: Date.now()
    });

    res.json({ id: runId, careerA, careerB, result: result.object });
  } catch (error: any) {
    console.error("Error comparing careers:", error);
    res.status(500).json({ error: "Failed to compare careers" });
  }
});

export default router;
