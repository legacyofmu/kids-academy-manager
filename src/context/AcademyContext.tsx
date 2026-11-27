"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { createInitialSampleData, formatLocalDateKey } from "@/data/sampleData";
import { generateId } from "@/lib/storage";
import type {
  AcademyAppData,
  AcademyScheduleItem,
  ChildProfile,
  ClassProgressItem,
  DailyAttendanceStatus,
  ReviewStatus,
  WrongAnswerNote,
} from "@/types/academy";

export type SyncStatus = "loading" | "synced" | "saving" | "error";

interface AcademyContextValue {
  data: AcademyAppData | null;
  syncStatus: SyncStatus;
  storageError: string | null;
  clearStorageError: () => void;
  refreshFromServer: () => Promise<void>;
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

function formatNowHHMM(): string {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, "0")}:${String(
    now.getMinutes()
  ).padStart(2, "0")}`;
}

export function AcademyProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<AcademyAppData | null>(null);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>("loading");
  const [storageError, setStorageError] = useState<string | null>(null);

  const latestDataRef = useRef<AcademyAppData | null>(null);
  const saveChainRef = useRef<Promise<void>>(Promise.resolve());
  const pendingSavesRef = useRef(0);

  const loadFromServer = useCallback(async () => {
    try {
      await saveChainRef.current;
      const res = await fetch("/api/academy", { cache: "no-store" });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const serverData = (await res.json()) as AcademyAppData;
      // Avoid overwriting optimistic state if a save started while fetching
      if (pendingSavesRef.current === 0) {
        latestDataRef.current = serverData;
        setData(serverData);
      }
      setSyncStatus("synced");
      setStorageError(null);
    } catch {
      setSyncStatus("error");
      setStorageError(
        "서버 데이터 파일(data/academy.json)을 불러오지 못했습니다. 서버 연결을 확인해 주세요."
      );
    }
  }, []);

  useEffect(() => {
    let active = true;
    const init = async () => {
      try {
        const res = await fetch("/api/academy", { cache: "no-store" });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const serverData = (await res.json()) as AcademyAppData;
        if (!active) return;
        latestDataRef.current = serverData;
        setData(serverData);
        setSyncStatus("synced");
        setStorageError(null);
      } catch {
        if (!active) return;
        setSyncStatus("error");
        setStorageError(
          "서버 데이터 파일(data/academy.json)을 불러오지 못했습니다. 서버 연결을 확인해 주세요."
        );
      }
    };
    void init();

    const handleVisibility = () => {
      if (document.visibilityState === "visible" && pendingSavesRef.current === 0) {
        void loadFromServer();
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);
    return () => {
      active = false;
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [loadFromServer]);

  const commitData = useCallback(
    (updater: (prev: AcademyAppData) => AcademyAppData) => {
      const base = latestDataRef.current ?? createInitialSampleData();
      const next = updater(base);
      latestDataRef.current = next;
      setData(next);
      setSyncStatus("saving");
      setStorageError(null);

      pendingSavesRef.current += 1;
      saveChainRef.current = saveChainRef.current
        .then(async () => {
          const res = await fetch("/api/academy", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(next),
          });
          if (!res.ok) {
            throw new Error(`HTTP ${res.status}`);
          }
        })
        .then(() => {
          pendingSavesRef.current = Math.max(0, pendingSavesRef.current - 1);
          if (pendingSavesRef.current === 0) {
            setSyncStatus("synced");
            setStorageError(null);
          }
        })
        .catch(() => {
          pendingSavesRef.current = Math.max(0, pendingSavesRef.current - 1);
          setSyncStatus("error");
          setStorageError(
            "서버 데이터 파일(data/academy.json)에 저장하지 못했습니다. 서버 상태를 확인해 주세요."
          );
        });
    },
    []
  );

  const clearStorageError = useCallback(() => {
    setStorageError(null);
  }, []);

  const refreshFromServer = useCallback(async () => {
    setSyncStatus("loading");
    await loadFromServer();
  }, [loadFromServer]);

  const updateProfile = useCallback(
    (profile: ChildProfile) => {
      commitData((prev) => ({ ...prev, profile }));
    },
    [commitData]
  );

  const addSchedule = useCallback(
    (item: Omit<AcademyScheduleItem, "id">) => {
      commitData((prev) => ({
        ...prev,
        schedules: [...prev.schedules, { ...item, id: generateId("sch") }],
      }));
    },
    [commitData]
  );

  const updateSchedule = useCallback(
    (id: string, item: Omit<AcademyScheduleItem, "id">) => {
      commitData((prev) => ({
        ...prev,
        schedules: prev.schedules.map((s) =>
          s.id === id ? { ...item, id } : s
        ),
      }));
    },
    [commitData]
  );

  const deleteSchedule = useCallback(
    (id: string) => {
      commitData((prev) => ({
        ...prev,
        schedules: prev.schedules.filter((s) => s.id !== id),
      }));
    },
    [commitData]
  );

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
    [commitData]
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
    [commitData]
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
    [commitData]
  );

  const deleteProgress = useCallback(
    (id: string) => {
      commitData((prev) => ({
        ...prev,
        progressList: prev.progressList.filter((p) => p.id !== id),
      }));
    },
    [commitData]
  );

  const addWrongNote = useCallback(
    (item: Omit<WrongAnswerNote, "id">) => {
      commitData((prev) => ({
        ...prev,
        wrongNotes: [{ ...item, id: generateId("wn") }, ...prev.wrongNotes],
      }));
    },
    [commitData]
  );

  const updateWrongNote = useCallback(
    (id: string, item: Partial<Omit<WrongAnswerNote, "id">>) => {
      commitData((prev) => ({
        ...prev,
        wrongNotes: prev.wrongNotes.map((n) =>
          n.id === id ? { ...n, ...item } : n
        ),
      }));
    },
    [commitData]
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
    [commitData]
  );

  const deleteWrongNote = useCallback(
    (id: string) => {
      commitData((prev) => ({
        ...prev,
        wrongNotes: prev.wrongNotes.filter((n) => n.id !== id),
      }));
    },
    [commitData]
  );

  const resetAllData = useCallback(() => {
    commitData(() => createInitialSampleData());
  }, [commitData]);

  return (
    <AcademyContext.Provider
      value={{
        data,
        syncStatus,
        storageError,
        clearStorageError,
        refreshFromServer,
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
