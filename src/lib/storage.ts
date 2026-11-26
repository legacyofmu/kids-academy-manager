import { createInitialSampleData } from "@/data/sampleData";
import type { AcademyAppData } from "@/types/academy";

export const STORAGE_KEY = "kids-academy-manager:v1";

export function loadAcademyData(): AcademyAppData {
  if (typeof window === "undefined") {
    return createInitialSampleData();
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = createInitialSampleData();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }

    const parsed = JSON.parse(raw) as Partial<AcademyAppData>;
    const fallback = createInitialSampleData();

    return {
      profile: parsed.profile ?? fallback.profile,
      schedules: Array.isArray(parsed.schedules) ? parsed.schedules : fallback.schedules,
      attendance: parsed.attendance && typeof parsed.attendance === "object" ? parsed.attendance : fallback.attendance,
      progressList: Array.isArray(parsed.progressList) ? parsed.progressList : fallback.progressList,
      wrongNotes: Array.isArray(parsed.wrongNotes) ? parsed.wrongNotes : fallback.wrongNotes,
    };
  } catch {
    return createInitialSampleData();
  }
}

export function saveAcademyData(data: AcademyAppData): boolean {
  if (typeof window === "undefined") return false;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

export function resetAcademyData(): AcademyAppData {
  const fresh = createInitialSampleData();
  saveAcademyData(fresh);
  return fresh;
}

export function generateId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

/**
 * Compresses an uploaded image file on the client so photos fit safely in LocalStorage.
 */
export async function compressImageFile(file: File, maxDimension = 900): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("이미지를 읽지 못했습니다."));
    reader.onload = () => {
      const result = reader.result;
      if (typeof result !== "string") {
        reject(new Error("이미지 형식이 올바르지 않습니다."));
        return;
      }

      const img = new Image();
      img.onerror = () => reject(new Error("이미지를 불러오지 못했습니다."));
      img.onload = () => {
        const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(result);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", 0.78));
      };
      img.src = result;
    };
    reader.readAsDataURL(file);
  });
}
