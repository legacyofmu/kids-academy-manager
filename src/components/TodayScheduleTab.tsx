"use client";

import { useMemo, useState } from "react";
import {
  AlertCircle,
  Backpack,
  BookOpenCheck,
  Bus,
  CalendarDays,
  CheckCircle2,
  Clock,
  Home,
  NotebookPen,
  Sparkles,
} from "lucide-react";
import { SubjectBadge } from "@/components/SubjectBadge";
import { useAcademy } from "@/context/AcademyContext";
import {
  DAYS_OF_WEEK,
  SUBJECT_STYLES,
  formatLocalDateKey,
  getKoreanDayOfWeek,
} from "@/data/sampleData";
import type { DayOfWeek, NavTab } from "@/types/academy";

interface TodayScheduleTabProps {
  onNavigate: (tab: NavTab) => void;
}

export function TodayScheduleTab({ onNavigate }: TodayScheduleTabProps) {
  const { data, toggleAttendance } = useAcademy();
  const [selectedOffset, setSelectedOffset] = useState<number>(0);

  const targetDate = useMemo(() => {
    const base = new Date();
    base.setDate(base.getDate() + selectedOffset);
    return base;
  }, [selectedOffset]);

  if (!data) return null;

  const targetDateKey = formatLocalDateKey(targetDate);
  const targetDay: DayOfWeek = getKoreanDayOfWeek(targetDate);
  const formattedDateLabel = `${targetDate.getMonth() + 1}월 ${targetDate.getDate()}일 (${targetDay})`;

  const daySchedules = [...data.schedules]
    .filter((s) => s.days.includes(targetDay))
    .sort((a, b) => a.startTime.localeCompare(b.startTime));

  const dayAttendance = data.attendance[targetDateKey] ?? {};
  const attendedCount = daySchedules.filter(
    (s) => dayAttendance[s.id]?.attended
  ).length;
  const dismissedCount = daySchedules.filter(
    (s) => dayAttendance[s.id]?.dismissed
  ).length;

  const pendingHomework = data.progressList.filter((p) => !p.homeworkDone);
  const unreviewedNotes = data.wrongNotes.filter(
    (n) => n.reviewStatus !== "완벽 이해"
  );

  const dayButtons: { offset: number; label: string }[] = [
    { offset: -1, label: "어제" },
    { offset: 0, label: "오늘" },
    { offset: 1, label: "내일" },
  ];

  return (
    <div className="space-y-5">
      {/* 오늘 요약 배너 */}
      <section className="rounded-3xl border border-amber-200/80 bg-gradient-to-br from-amber-50 via-white to-orange-50/70 p-5 shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-100/90 px-3 py-1 text-xs font-bold text-amber-800">
              <CalendarDays className="h-3.5 w-3.5" />
              {selectedOffset === 0 ? "오늘의 학원 브리핑" : "일정 미리보기"}
            </div>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-stone-800">
              {formattedDateLabel}
            </h2>
            <p className="mt-1 text-sm text-stone-600">
              {daySchedules.length > 0
                ? `${data.profile.name}의 예정된 학원은 총 ${daySchedules.length}곳이에요.`
                : `${targetDay}요일에는 등록된 학원 일정이 없어요.`}
            </p>
          </div>

          <div className="flex items-center gap-1.5 self-start rounded-2xl border border-amber-200/70 bg-white/90 p-1 shadow-xs sm:self-center">
            {dayButtons.map((btn) => {
              const active = selectedOffset === btn.offset;
              return (
                <button
                  key={btn.offset}
                  type="button"
                  onClick={() => setSelectedOffset(btn.offset)}
                  className={`rounded-xl px-3.5 py-1.5 text-sm font-semibold transition ${
                    active
                      ? "bg-amber-500 text-white shadow-xs"
                      : "text-stone-600 hover:bg-amber-50"
                  }`}
                >
                  {btn.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* 요약 수치 4칸 */}
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-2xl border border-stone-200/70 bg-white/95 p-3.5">
            <span className="text-xs font-medium text-stone-500">예정 학원</span>
            <p className="mt-1 text-xl font-bold text-stone-800">
              {daySchedules.length}개
            </p>
          </div>
          <div className="rounded-2xl border border-emerald-200/70 bg-emerald-50/60 p-3.5">
            <span className="text-xs font-medium text-emerald-700">
              등원 / 하원 완료
            </span>
            <p className="mt-1 text-xl font-bold text-emerald-800">
              {attendedCount} / {dismissedCount}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate("progress")}
            className="rounded-2xl border border-sky-200/70 bg-sky-50/60 p-3.5 text-left transition hover:bg-sky-100/70"
          >
            <span className="flex items-center gap-1 text-xs font-medium text-sky-700">
              <BookOpenCheck className="h-3.5 w-3.5" />
              남은 학원 숙제
            </span>
            <p className="mt-1 text-xl font-bold text-sky-900">
              {pendingHomework.length}건
            </p>
          </button>
          <button
            type="button"
            onClick={() => onNavigate("wrong-notes")}
            className="rounded-2xl border border-rose-200/70 bg-rose-50/60 p-3.5 text-left transition hover:bg-rose-100/70"
          >
            <span className="flex items-center gap-1 text-xs font-medium text-rose-700">
              <NotebookPen className="h-3.5 w-3.5" />
              복습할 오답
            </span>
            <p className="mt-1 text-xl font-bold text-rose-900">
              {unreviewedNotes.length}개
            </p>
          </button>
        </div>
      </section>

      {/* 요일 빠른 이동 바 */}
      <div className="flex items-center justify-between gap-2 overflow-x-auto pb-1">
        <span className="shrink-0 text-xs font-semibold text-stone-500">
          다른 요일 보기
        </span>
        <div className="flex items-center gap-1.5">
          {DAYS_OF_WEEK.map((day) => {
            const isSelected = day === targetDay;
            const todayIdx = new Date().getDay();
            const map = ["일", "월", "화", "수", "목", "금", "토"];
            const currentIdx = map.indexOf(day);
            const diff = currentIdx - todayIdx;
            return (
              <button
                key={day}
                type="button"
                onClick={() => setSelectedOffset(diff)}
                className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold transition ${
                  isSelected
                    ? "bg-stone-800 text-white"
                    : "border border-stone-200 bg-white text-stone-600 hover:bg-stone-100"
                }`}
              >
                {day}
              </button>
            );
          })}
        </div>
      </div>

      {/* 오늘의 학원 리스트 */}
      <section className="space-y-3.5">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-stone-800">
            {targetDay}요일 등·하원 타임라인
          </h3>
          <button
            type="button"
            onClick={() => onNavigate("timetable")}
            className="text-sm font-semibold text-amber-700 hover:underline"
          >
            시간표 전체 관리 →
          </button>
        </div>

        {daySchedules.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-stone-300 bg-white px-6 py-12 text-center">
            <Sparkles className="mx-auto h-9 w-9 text-amber-400" />
            <p className="mt-3 text-base font-bold text-stone-700">
              {targetDay}요일에는 예정된 학원이 없어요!
            </p>
            <p className="mt-1 text-sm text-stone-500">
              자유롭게 쉬거나 부족한 오답노트를 복습하는 날로 활용해 보세요.
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              <button
                type="button"
                onClick={() => onNavigate("timetable")}
                className="rounded-xl bg-amber-500 px-4 py-2 text-sm font-bold text-white transition hover:bg-amber-600"
              >
                시간표 추가하기
              </button>
              <button
                type="button"
                onClick={() => onNavigate("wrong-notes")}
                className="rounded-xl border border-stone-200 bg-stone-50 px-4 py-2 text-sm font-semibold text-stone-700 transition hover:bg-stone-100"
              >
                오답노트 보러가기
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-3.5">
            {daySchedules.map((item) => {
              const status = dayAttendance[item.id] ?? {
                attended: false,
                dismissed: false,
              };
              const style = SUBJECT_STYLES[item.subject];

              const statusBadge = status.dismissed
                ? {
                    label: "하원 완료",
                    cls: "bg-emerald-100 text-emerald-800 border-emerald-200",
                  }
                : status.attended
                ? {
                    label: "등원 완료 · 수업 중",
                    cls: "bg-sky-100 text-sky-800 border-sky-200",
                  }
                : {
                    label: "등원 전",
                    cls: "bg-stone-100 text-stone-600 border-stone-200",
                  };

              return (
                <article
                  key={item.id}
                  className={`rounded-3xl border bg-white p-4 shadow-xs transition sm:p-5 ${
                    status.dismissed
                      ? "border-emerald-200 bg-emerald-50/20"
                      : style.cardBorder
                  }`}
                >
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="space-y-2.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <SubjectBadge subject={item.subject} />
                        <span
                          className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-bold ${statusBadge.cls}`}
                        >
                          {statusBadge.label}
                        </span>
                      </div>

                      <div>
                        <h4 className="text-lg font-bold text-stone-900">
                          {item.academyName}
                        </h4>
                        <p className="mt-1 flex items-center gap-1.5 text-base font-semibold text-stone-700">
                          <Clock className="h-4 w-4 text-amber-600" />
                          {item.startTime} ~ {item.endTime}
                        </p>
                      </div>

                      <div className="space-y-1.5 pt-1 text-sm text-stone-600">
                        {item.shuttleInfo && (
                          <div className="flex items-start gap-2 rounded-xl bg-stone-50 px-3 py-2">
                            <Bus className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                            <span>
                              <strong className="font-semibold text-stone-700">
                                셔틀·이동:
                              </strong>{" "}
                              {item.shuttleInfo}
                            </span>
                          </div>
                        )}
                        {item.prepNote && (
                          <div className="flex items-start gap-2 rounded-xl bg-amber-50/60 px-3 py-2">
                            <Backpack className="mt-0.5 h-4 w-4 shrink-0 text-orange-600" />
                            <span>
                              <strong className="font-semibold text-stone-700">
                                준비물:
                              </strong>{" "}
                              {item.prepNote}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* 등원 / 하원 체크 버튼 */}
                    <div className="flex shrink-0 gap-2 sm:flex-col sm:min-w-[148px]">
                      <button
                        type="button"
                        onClick={() =>
                          toggleAttendance(targetDateKey, item.id, "attended")
                        }
                        className={`flex flex-1 items-center justify-center gap-1.5 rounded-2xl border px-3.5 py-2.5 text-sm font-bold transition ${
                          status.attended
                            ? "border-sky-500 bg-sky-500 text-white shadow-xs"
                            : "border-stone-200 bg-stone-50 text-stone-700 hover:bg-sky-50 hover:border-sky-300"
                        }`}
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        <span>
                          {status.attended
                            ? `등원 (${status.attendedAt ?? "완료"})`
                            : "등원 체크"}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          toggleAttendance(targetDateKey, item.id, "dismissed")
                        }
                        className={`flex flex-1 items-center justify-center gap-1.5 rounded-2xl border px-3.5 py-2.5 text-sm font-bold transition ${
                          status.dismissed
                            ? "border-emerald-600 bg-emerald-600 text-white shadow-xs"
                            : "border-stone-200 bg-stone-50 text-stone-700 hover:bg-emerald-50 hover:border-emerald-300"
                        }`}
                      >
                        <Home className="h-4 w-4" />
                        <span>
                          {status.dismissed
                            ? `하원 (${status.dismissedAt ?? "완료"})`
                            : "하원 체크"}
                        </span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* 하단 알림: 남은 숙제 요약 */}
      {pendingHomework.length > 0 && (
        <section className="rounded-3xl border border-stone-200 bg-white p-4 shadow-xs sm:p-5">
          <div className="flex items-center justify-between">
            <h3 className="flex items-center gap-2 text-base font-bold text-stone-800">
              <AlertCircle className="h-4 w-4 text-amber-500" />
              잊지 말고 챙길 숙제 ({pendingHomework.length}건)
            </h3>
            <button
              type="button"
              onClick={() => onNavigate("progress")}
              className="text-xs font-semibold text-sky-700 hover:underline"
            >
              진도 탭에서 체크 →
            </button>
          </div>
          <ul className="mt-3 space-y-2">
            {pendingHomework.map((hw) => (
              <li
                key={hw.id}
                className="flex flex-col gap-1 rounded-2xl bg-stone-50 px-3.5 py-2.5 text-sm sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-center gap-2">
                  <SubjectBadge subject={hw.subject} size="sm" />
                  <span className="font-semibold text-stone-800">
                    {hw.academyName}
                  </span>
                </div>
                <span className="text-stone-600">{hw.homework}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
