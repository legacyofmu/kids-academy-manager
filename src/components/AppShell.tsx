"use client";

import { useState } from "react";
import {
  AlertTriangle,
  CalendarCheck2,
  CalendarRange,
  GraduationCap,
  NotebookPen,
  RefreshCw,
  RotateCcw,
  Settings2,
  TrendingUp,
  X,
} from "lucide-react";
import { Modal } from "@/components/Modal";
import { ProgressTab } from "@/components/ProgressTab";
import { TimetableTab } from "@/components/TimetableTab";
import { TodayScheduleTab } from "@/components/TodayScheduleTab";
import { WrongNotesTab } from "@/components/WrongNotesTab";
import { useAcademy } from "@/context/AcademyContext";
import type { NavTab } from "@/types/academy";

const TABS: {
  id: NavTab;
  label: string;
  shortLabel: string;
  icon: typeof CalendarCheck2;
}[] = [
  {
    id: "today",
    label: "오늘의 일정",
    shortLabel: "오늘 일정",
    icon: CalendarCheck2,
  },
  {
    id: "timetable",
    label: "학원 시간표",
    shortLabel: "시간표",
    icon: CalendarRange,
  },
  {
    id: "progress",
    label: "수업 진도",
    shortLabel: "수업 진도",
    icon: TrendingUp,
  },
  {
    id: "wrong-notes",
    label: "오답노트",
    shortLabel: "오답노트",
    icon: NotebookPen,
  },
];

export function AppShell() {
  const {
    data,
    syncStatus,
    storageError,
    clearStorageError,
    refreshFromServer,
    updateProfile,
    resetAllData,
  } = useAcademy();
  const [activeTab, setActiveTab] = useState<NavTab>("today");
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [nameInput, setNameInput] = useState("");
  const [gradeInput, setGradeInput] = useState("");

  const openProfileModal = () => {
    if (!data) return;
    setNameInput(data.profile.name);
    setGradeInput(data.profile.grade);
    setProfileModalOpen(true);
  };

  const handleProfileSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      name: nameInput.trim() || "지우",
      grade: gradeInput.trim() || "초등 4학년",
    });
    setProfileModalOpen(false);
  };

  const handleResetSample = () => {
    if (
      window.confirm(
        "현재 저장된 모든 일정을 초기 샘플 데이터(초등 4학년 예시)로 되돌릴까요?"
      )
    ) {
      resetAllData();
      setProfileModalOpen(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col pb-24 sm:pb-10">
      {/* 상단 고정 헤더 + 데스크톱 탭 바 */}
      <header className="sticky top-0 z-30 border-b border-stone-200/80 bg-[#FFFDF9]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-2 px-3.5 py-3 sm:gap-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-2 sm:gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-amber-100 text-amber-700 shadow-xs sm:h-10 sm:w-10">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h1 className="truncate text-[15px] font-extrabold tracking-tight text-stone-900 sm:text-lg">
                우리아이 학원노트
              </h1>
              <p className="truncate text-[11px] font-medium text-stone-500 sm:text-xs">
                일정 · 진도 · 오답 관리
              </p>
            </div>
          </div>

          {data && (
            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={() => void refreshFromServer()}
                disabled={syncStatus === "loading" || syncStatus === "saving"}
                className="inline-flex h-8 items-center gap-1.5 rounded-full border border-stone-200 bg-white px-2 text-xs font-semibold text-stone-600 transition hover:bg-stone-100 disabled:opacity-60 sm:h-9 sm:px-3"
                title="서버 데이터 파일에서 최신 내용 새로고침"
                aria-label="서버 동기화 새로고침"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${
                    syncStatus === "loading" || syncStatus === "saving"
                      ? "animate-spin text-amber-600"
                      : syncStatus === "error"
                      ? "text-rose-600"
                      : "text-emerald-600"
                  }`}
                />
                <span className="hidden sm:inline">
                  {syncStatus === "saving"
                    ? "저장 중"
                    : syncStatus === "loading"
                    ? "불러오는 중"
                    : syncStatus === "error"
                    ? "연결 확인"
                    : "서버 동기화"}
                </span>
              </button>

              <button
                type="button"
                onClick={openProfileModal}
                className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-xs font-bold text-amber-900 transition hover:bg-amber-100 sm:gap-1.5 sm:px-3 sm:text-sm"
                title="아이 정보 및 샘플 초기화 설정"
              >
                <span>{data.profile.name}</span>
                <span className="text-amber-700">({data.profile.grade})</span>
                <Settings2 className="h-3.5 w-3.5 shrink-0 text-amber-700" />
              </button>
            </div>
          )}
        </div>

        {/* 데스크톱/태블릿 상단 탭 네비게이션 */}
        <nav
          aria-label="주요 메뉴"
          className="mx-auto hidden max-w-5xl gap-2 px-4 pb-3 sm:flex sm:px-6"
        >
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex flex-1 items-center justify-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-bold transition ${
                  active
                    ? "bg-stone-800 text-white shadow-sm"
                    : "border border-stone-200/80 bg-white text-stone-600 hover:bg-stone-100 hover:text-stone-900"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </header>

      {/* 저장 오류 알림 */}
      {storageError && (
        <div className="mx-auto mt-4 w-full max-w-5xl px-4 sm:px-6">
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-800">
            <span className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              {storageError}
            </span>
            <button
              type="button"
              onClick={clearStorageError}
              className="rounded-lg p-1 hover:bg-rose-100"
              aria-label="알림 닫기"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* 메인 콘텐츠 */}
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-5 sm:px-6 sm:py-6">
        {!data ? (
          <div className="space-y-4">
            <div className="h-40 animate-pulse rounded-3xl bg-stone-200/60" />
            <div className="h-32 animate-pulse rounded-3xl bg-stone-200/60" />
            <div className="h-32 animate-pulse rounded-3xl bg-stone-200/60" />
          </div>
        ) : (
          <>
            {activeTab === "today" && (
              <TodayScheduleTab onNavigate={setActiveTab} />
            )}
            {activeTab === "timetable" && <TimetableTab />}
            {activeTab === "progress" && <ProgressTab />}
            {activeTab === "wrong-notes" && <WrongNotesTab />}
          </>
        )}
      </main>

      {/* 모바일 하단 고정 탭 바 */}
      <nav
        aria-label="모바일 하단 메뉴"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-stone-200 bg-white/95 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-1.5 backdrop-blur-md sm:hidden"
      >
        <div className="grid grid-cols-4 gap-1">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex flex-col items-center justify-center gap-1 rounded-2xl py-2 text-[11px] font-bold transition ${
                  active
                    ? "bg-amber-100/90 text-amber-900"
                    : "text-stone-500 hover:bg-stone-50"
                }`}
              >
                <Icon
                  className={`h-5 w-5 ${
                    active ? "text-amber-700" : "text-stone-400"
                  }`}
                />
                <span>{tab.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* 아이 프로필 & 샘플 초기화 모달 */}
      <Modal
        open={profileModalOpen}
        onClose={() => setProfileModalOpen(false)}
        title="아이 정보 및 데이터 설정"
      >
        <form onSubmit={handleProfileSave} className="space-y-4">
          <div>
            <label
              htmlFor="child-name"
              className="block text-sm font-bold text-stone-700"
            >
              아이 이름 / 별명
            </label>
            <input
              id="child-name"
              type="text"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              className="mt-1.5 w-full rounded-2xl border border-stone-300 px-4 py-2.5 text-sm focus:border-amber-500 focus:outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="child-grade"
              className="block text-sm font-bold text-stone-700"
            >
              학년
            </label>
            <input
              id="child-grade"
              type="text"
              value={gradeInput}
              onChange={(e) => setGradeInput(e.target.value)}
              placeholder="예: 초등 4학년"
              className="mt-1.5 w-full rounded-2xl border border-stone-300 px-4 py-2.5 text-sm focus:border-amber-500 focus:outline-none"
            />
          </div>

          <div className="rounded-2xl border border-stone-200 bg-stone-50 p-3.5">
            <p className="text-xs font-bold text-stone-700">
              테스트 데이터 초기화
            </p>
            <p className="mt-1 text-xs text-stone-500">
              추가·수정한 내역을 지우고 초등 4학년 기본 샘플 데이터로 되돌립니다.
            </p>
            <button
              type="button"
              onClick={handleResetSample}
              className="mt-2.5 inline-flex items-center gap-1.5 rounded-xl border border-stone-300 bg-white px-3 py-1.5 text-xs font-bold text-stone-700 hover:bg-stone-100"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              샘플 데이터로 초기화
            </button>
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setProfileModalOpen(false)}
              className="rounded-2xl border border-stone-200 px-4 py-2.5 text-sm font-semibold text-stone-600 hover:bg-stone-50"
            >
              닫기
            </button>
            <button
              type="submit"
              className="rounded-2xl bg-amber-500 px-5 py-2.5 text-sm font-bold text-white shadow-xs hover:bg-amber-600"
            >
              저장
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
