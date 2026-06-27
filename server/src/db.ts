import { Database } from "bun:sqlite";
import path from "path";

// import.meta.dir is Bun's equivalent of __dirname
const DB_PATH = path.join(import.meta.dir, "../../ai-career-coach.db");

const db = new Database(DB_PATH, { create: true });

db.exec("PRAGMA journal_mode = WAL");
db.exec("PRAGMA foreign_keys = ON");

// Create tables for the new 3-service architecture
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    created_at INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS skill_gap_runs (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id),
    target_career TEXT NOT NULL,
    current_skills TEXT,
    result_json TEXT NOT NULL,
    created_at INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS comparison_runs (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id),
    career_a TEXT NOT NULL,
    career_b TEXT NOT NULL,
    result_json TEXT NOT NULL,
    created_at INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS resume_runs (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id),
    resume_text TEXT NOT NULL,
    result_json TEXT NOT NULL,
    created_at INTEGER NOT NULL
  );
`);

export interface UserRow {
  id: string;
  created_at: number;
}

export interface SkillGapRun {
  id: string;
  user_id: string;
  target_career: string;
  current_skills: string; // JSON array of skills or free text
  result_json: string;
  created_at: number;
}

export interface ComparisonRun {
  id: string;
  user_id: string;
  career_a: string;
  career_b: string;
  result_json: string;
  created_at: number;
}

export interface ResumeRun {
  id: string;
  user_id: string;
  resume_text: string;
  result_json: string;
  created_at: number;
}

// User Helpers
export function getOrCreateUser(userId: string): UserRow {
  let user = db.query("SELECT * FROM users WHERE id = ?").get(userId) as UserRow | null;
  if (!user) {
    const now = Date.now();
    db.query("INSERT INTO users (id, created_at) VALUES (?, ?)").run(userId, now);
    user = { id: userId, created_at: now };
  }
  return user;
}

// Skill Gap Helpers
export function insertSkillGapRun(r: SkillGapRun): void {
  db.query("INSERT INTO skill_gap_runs (id, user_id, target_career, current_skills, result_json, created_at) VALUES (?, ?, ?, ?, ?, ?)")
    .run(r.id, r.user_id, r.target_career, r.current_skills, r.result_json, r.created_at);
}

export function getSkillGapHistory(userId: string): SkillGapRun[] {
  return db.query("SELECT * FROM skill_gap_runs WHERE user_id = ? ORDER BY created_at DESC").all(userId) as SkillGapRun[];
}

// Comparison Helpers
export function insertComparisonRun(r: ComparisonRun): void {
  db.query("INSERT INTO comparison_runs (id, user_id, career_a, career_b, result_json, created_at) VALUES (?, ?, ?, ?, ?, ?)")
    .run(r.id, r.user_id, r.career_a, r.career_b, r.result_json, r.created_at);
}

export function getComparisonHistory(userId: string): ComparisonRun[] {
  return db.query("SELECT * FROM comparison_runs WHERE user_id = ? ORDER BY created_at DESC").all(userId) as ComparisonRun[];
}

// Resume Helpers
export function insertResumeRun(r: ResumeRun): void {
  db.query("INSERT INTO resume_runs (id, user_id, resume_text, result_json, created_at) VALUES (?, ?, ?, ?, ?)")
    .run(r.id, r.user_id, r.resume_text, r.result_json, r.created_at);
}

export function getResumeHistory(userId: string): ResumeRun[] {
  return db.query("SELECT * FROM resume_runs WHERE user_id = ? ORDER BY created_at DESC").all(userId) as ResumeRun[];
}

export default db;
