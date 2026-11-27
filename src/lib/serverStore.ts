import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { createInitialSampleData } from "@/data/sampleData";
import type { AcademyAppData } from "@/types/academy";

function getDataFilePath(): string {
  const customPath = process.env.ACADEMY_DATA_FILE?.trim();
  if (customPath) {
    return path.resolve(customPath);
  }
  return path.join(process.cwd(), "data", "academy.json");
}

let writeQueue: Promise<unknown> = Promise.resolve();

function enqueue<T>(task: () => Promise<T>): Promise<T> {
  const next = writeQueue.then(task, task);
  writeQueue = next.then(
    () => undefined,
    () => undefined
  );
  return next;
}

export function isValidAcademyData(value: unknown): value is AcademyAppData {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<AcademyAppData>;
  return (
    Boolean(candidate.profile && typeof candidate.profile === "object") &&
    Array.isArray(candidate.schedules) &&
    Boolean(candidate.attendance && typeof candidate.attendance === "object") &&
    Array.isArray(candidate.progressList) &&
    Array.isArray(candidate.wrongNotes)
  );
}

function normalizeAcademyData(parsed: Partial<AcademyAppData>): AcademyAppData {
  const fallback = createInitialSampleData();
  return {
    profile:
      parsed.profile &&
      typeof parsed.profile.name === "string" &&
      typeof parsed.profile.grade === "string"
        ? parsed.profile
        : fallback.profile,
    schedules: Array.isArray(parsed.schedules)
      ? parsed.schedules
      : fallback.schedules,
    attendance:
      parsed.attendance && typeof parsed.attendance === "object"
        ? parsed.attendance
        : fallback.attendance,
    progressList: Array.isArray(parsed.progressList)
      ? parsed.progressList
      : fallback.progressList,
    wrongNotes: Array.isArray(parsed.wrongNotes)
      ? parsed.wrongNotes
      : fallback.wrongNotes,
  };
}

async function atomicWriteJson(
  filePath: string,
  data: AcademyAppData
): Promise<void> {
  const dir = path.dirname(filePath);
  await mkdir(dir, { recursive: true });
  const tmpPath = `${filePath}.${process.pid}.${Date.now()}.tmp`;
  await writeFile(/*turbopackIgnore: true*/ tmpPath, JSON.stringify(data, null, 2), "utf-8");
  await rename(/*turbopackIgnore: true*/ tmpPath, filePath);
}

export async function readServerAcademyData(): Promise<AcademyAppData> {
  return enqueue(async () => {
    const filePath = getDataFilePath();
    try {
      const raw = await readFile(/*turbopackIgnore: true*/ filePath, "utf-8");
      const parsed = JSON.parse(raw) as Partial<AcademyAppData>;
      return normalizeAcademyData(parsed);
    } catch (error) {
      const code =
        error && typeof error === "object" && "code" in error
          ? (error as { code?: string }).code
          : undefined;
      if (code === "ENOENT") {
        const initial = createInitialSampleData();
        await atomicWriteJson(filePath, initial);
        return initial;
      }
      throw error;
    }
  });
}

export async function writeServerAcademyData(
  data: AcademyAppData
): Promise<AcademyAppData> {
  return enqueue(async () => {
    const filePath = getDataFilePath();
    const normalized = normalizeAcademyData(data);
    await atomicWriteJson(filePath, normalized);
    return normalized;
  });
}
