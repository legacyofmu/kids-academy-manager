"use client";

import React, { createContext, useCallback, useContext, useSyncExternalStore } from "react";
import { formatLocalDateKey } from "@/data/sampleData";
import {
  generateId,
  loadAcademyData,
  resetAcademyData,
  saveAcademyData,
} from "@/lib/storage";
import type {
  AcademyAppData,
  AcademyScheduleItem,
  ChildProfile,
  ClassProgressItem,
  DailyAttendanceStatus,
  ReviewStatus,
  WrongAnswerNote,
} from "@/types/academy";

interface AcademyContextValue {
  data: AcademyAppData | null;
  storageError: string | null;
  clearStorageError: () => void;
  updateProfile: (profile: ChildProfile) => void;
  addSchedule: (item: Omit<AcademyScheduleItem, "id">) => void;
  updateSchedule: (id: string, item: Omit<AcademyScheduleItem, "id">) => void;
  deleteSchedule: (id: string) => void;
  toggleAttendance: (
    dateKey: string,
    scheduleId: string,
    field: "attended" | "dismissed"
  ) => void;
  addProgress: (item: Omit<ClassProgressItem, "id" | "updatedAt">) => void;
  updateProgress: (
    id: string,
    item: Partial<Omit<ClassProgressItem, "id">>
  ) => void;
  deleteProgress: (id: string) => void;
  addWrongNote: (item: Omit<WrongAnswerNote, "id">) => void;
  updateWrongNote: (
    id: string,
    item: Partial<Omit<WrongAnswerNote, "id">>
  ) => void;
  cycleWrongNoteStatus: (id: string, nextStatus: ReviewStatus) => void;
  deleteWrongNote: (id: string) => void;
  resetAllData: () => void;
}

const AcademyContext = createContext<AcademyContextValue | null>(null);

let cachedData: AcademyAppData | null = null;
let cachedStorageError: string | null = null;
const listeners = new Set<() => void>();

function emitChange() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (typeof window !== "undefined") {
    const handleStorage = () => {
      cachedData = loadAcademyData();
      listener();
    };
    window.addEventListener("storage", handleStorage);
    return () => {
      listeners.delete(listener);
      window.removeEventListener("storage", handleStorage);
    };
  }
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot(): AcademyAppData | null {
  if (typeof window === "undefined") return null;
  if (!cachedData) {
    cachedData = loadAcademyData();
  }
  return cachedData;
}

function getServerSnapshot(): AcademyAppData | null {
  return null;
}

function subscribeError(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getErrorSnapshot(): string | null {
  return cachedStorageError;
}

function getServerErrorSnapshot(): string | null {
  return null;
}

function commitData(updater: (prev: AcademyAppData) => AcademyAppData) {
  const current = getSnapshot() ?? loadAcademyData();
  const next = updater(current);
  cachedData = next;
  const saved = saveAcademyData(next);
  cachedStorageError = saved
    ? null
    : "브라우저 저장 공간이 부족하여 일부 변경 사항을 저장하지 못했습니다. 큰 사진 파일 크기를 줄여 주세요.";
  emitChange();
}

function formatNowHHMM(): string {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, "0")}:${String(
    now.getMinutes()
  ).padStart(2, "0")}`;
}

export function AcademyProvider({ children }: { children: React.ReactNode }) {
  const data = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const storageError = useSyncExternalStore(
    subscribeError,
    getErrorSnapshot,
    getServerErrorSnapshot
  );

  const clearStorageError = useCallback(() => {
    cachedStorageError = null;
    emitChange();
  }, []);

  const updateProfile = useCallback((profile: ChildProfile) => {
    commitData((prev) => ({ ...prev, profile }));
  }, []);

  const addSchedule = useCallback((item: Omit<AcademyScheduleItem, "id">) => {
    commitData((prev) => ({
      ...prev,
      schedules: [...prev.schedules, { ...item, id: generateId("sch") }],
    }));
  }, []);

  const updateSchedule = useCallback(
    (id: string, item: Omit<AcademyScheduleItem, "id">) => {
      commitData((prev) => ({
        ...prev,
        schedules: prev.schedules.map((s) => (s.id === id ? { ...item, id } : s)),
      }));
    },
    []
  );

  const deleteSchedule = useCallback((id: string) => {
    commitData((prev) => ({
      ...prev,
      schedules: prev.schedules.filter((s) => s.id !== id),
    }));
  }, []);

  const toggleAttendance = useCallback(
    (dateKey: string, scheduleId: string, field: "attended" | "dismissed") => {
      const timeNow = formatNowHHMM();
      commitData((prev) => {
        const dayMap = prev.attendance[dateKey] ?? {};
        const current: DailyAttendanceStatus = dayMap[scheduleId] ?? {
          attended: false,
          dismissed: false,
        };

        let nextStatus: DailyAttendanceStatus;
        if (field === "attended") {
          const nextAttended = !current.attended;
          nextStatus = {
            attended: nextAttended,
            dismissed: nextAttended ? current.dismissed : false,
            attendedAt: nextAttended ? timeNow : undefined,
            dismissedAt: nextAttended ? current.dismissedAt : undefined,
          };
        } else {
          const nextDismissed = !current.dismissed;
          nextStatus = {
            attended: nextDismissed ? true : current.attended,
            dismissed: nextDismissed,
            attendedAt:
              nextDismissed && !current.attended
                ? timeNow
                : current.attendedAt,
            dismissedAt: nextDismissed ? timeNow : undefined,
          };
        }

        return {
          ...prev,
          attendance: {
            ...prev.attendance,
            [dateKey]: {
              ...dayMap,
              [scheduleId]: nextStatus,
            },
          },
        };
      });
    },
    []
  );

  const addProgress = useCallback(
    (item: Omit<ClassProgressItem, "id" | "updatedAt">) => {
      const todayKey = formatLocalDateKey(new Date());
      commitData((prev) => ({
        ...prev,
        progressList: [
          { ...item, id: generateId("prog"), updatedAt: todayKey },
          ...prev.progressList,
        ],
      }));
    },
    []
  );

  const updateProgress = useCallback(
    (id: string, item: Partial<Omit<ClassProgressItem, "id">>) => {
      const todayKey = formatLocalDateKey(new Date());
      commitData((prev) => ({
        ...prev,
        progressList: prev.progressList.map((p) =>
          p.id === id ? { ...p, ...item, updatedAt: todayKey } : p
        ),
      }));
    },
    []
  );

  const deleteProgress = useCallback((id: string) => {
    commitData((prev) => ({
      ...prev,
      progressList: prev.progressList.filter((p) => p.id !== id),
    }));
  }, []);

  const addWrongNote = useCallback((item: Omit<WrongAnswerNote, "id">) => {
    commitData((prev) => ({
      ...prev,
      wrongNotes: [{ ...item, id: generateId("wn") }, ...prev.wrongNotes],
    }));
  }, []);

  const updateWrongNote = useCallback(
    (id: string, item: Partial<Omit<WrongAnswerNote, "id">>) => {
      commitData((prev) => ({
        ...prev,
        wrongNotes: prev.wrongNotes.map((n) =>
          n.id === id ? { ...n, ...item } : n
        ),
      }));
    },
    []
  );

  const cycleWrongNoteStatus = useCallback(
    (id: string, nextStatus: ReviewStatus) => {
      commitData((prev) => ({
        ...prev,
        wrongNotes: prev.wrongNotes.map((n) =>
          n.id === id ? { ...n, reviewStatus: nextStatus } : n
        ),
      }));
    },
    []
  );

  const deleteWrongNote = useCallback((id: string) => {
    commitData((prev) => ({
      ...prev,
      wrongNotes: prev.wrongNotes.filter((n) => n.id !== id),
    }));
  }, []);

  const resetAllData = useCallback(() => {
    cachedData = resetAcademyData();
    cachedStorageError = null;
    emitChange();
  }, []);

  return (
    <AcademyContext.Provider
      value={{
        data,
        storageError,
        clearStorageError,
        updateProfile,
        addSchedule,
        updateSchedule,
        deleteSchedule,
        toggleAttendance,
        addProgress,
        updateProgress,
        deleteProgress,
        addWrongNote,
        updateWrongNote,
        cycleWrongNoteStatus,
        deleteWrongNote,
        resetAllData,
      }}
    >
      {children}
    </AcademyContext.Provider>
  );
}

export function useAcademy(): AcademyContextValue {
  const ctx = useContext(AcademyContext);
  if (!ctx) {
    throw new Error("useAcademy must be used inside AcademyProvider");
  }
  return ctx;
}
