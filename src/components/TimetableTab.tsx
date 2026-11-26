"use client";

import { useState } from "react";
import {
  Backpack,
  Bus,
  CalendarRange,
  Clock,
  LayoutGrid,
  List,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import { Modal } from "@/components/Modal";
import { SubjectBadge } from "@/components/SubjectBadge";
import { useAcademy } from "@/context/AcademyContext";
import {
  DAYS_OF_WEEK,
  SUBJECT_OPTIONS,
  SUBJECT_STYLES,
} from "@/data/sampleData";
import type {
  AcademyScheduleItem,
  DayOfWeek,
  SubjectType,
} from "@/types/academy";

interface ScheduleFormState {
  subject: SubjectType;
  academyName: string;
  days: DayOfWeek[];
  startTime: string;
  endTime: string;
  shuttleInfo: string;
  prepNote: string;
}

const EMPTY_FORM: ScheduleFormState = {
  subject: "수학",
  academyName: "",
  days: ["월", "수"],
  startTime: "15:30",
  endTime: "17:00",
  shuttleInfo: "",
  prepNote: "",
};

export function TimetableTab() {
  const { data, addSchedule, updateSchedule, deleteSchedule } = useAcademy();
  const [viewMode, setViewMode] = useState<"weekly" | "list">("weekly");
  const [selectedDayFilter, setSelectedDayFilter] = useState<DayOfWeek | "전체">(
    "전체"
  );
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ScheduleFormState>(EMPTY_FORM);
  const [formError, setFormError] = useState<string | null>(null);

  if (!data) return null;

  const openAddModal = (presetDay?: DayOfWeek) => {
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      days: presetDay ? [presetDay] : ["월", "수"],
    });
    setFormError(null);
    setModalOpen(true);
  };

  const openEditModal = (item: AcademyScheduleItem) => {
    setEditingId(item.id);
    setForm({
      subject: item.subject,
      academyName: item.academyName,
      days: [...item.days],
      startTime: item.startTime,
      endTime: item.endTime,
      shuttleInfo: item.shuttleInfo,
      prepNote: item.prepNote,
    });
    setFormError(null);
    setModalOpen(true);
  };

  const toggleDayInForm = (day: DayOfWeek) => {
    setForm((prev) => {
      const exists = prev.days.includes(day);
      const nextDays = exists
        ? prev.days.filter((d) => d !== day)
        : [...prev.days, day];
      return {
        ...prev,
        days: DAYS_OF_WEEK.filter((d) => nextDays.includes(d)),
      };
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.academyName.trim()) {
      setFormError("학원 이름을 입력해 주세요.");
      return;
    }
    if (form.days.length === 0) {
      setFormError("수업 요일을 최소 1개 이상 선택해 주세요.");
      return;
    }
    if (form.startTime >= form.endTime) {
      setFormError("하원 시간은 등원 시간보다 늦어야 해요.");
      return;
    }

    const payload = {
      subject: form.subject,
      academyName: form.academyName.trim(),
      days: form.days,
      startTime: form.startTime,
      endTime: form.endTime,
      shuttleInfo: form.shuttleInfo.trim(),
      prepNote: form.prepNote.trim(),
    };

    if (editingId) {
      updateSchedule(editingId, payload);
    } else {
      addSchedule(payload);
    }
    setModalOpen(false);
  };

  const handleDelete = (item: AcademyScheduleItem) => {
    if (window.confirm(`'${item.academyName}' 일정을 삭제할까요?`)) {
      deleteSchedule(item.id);
    }
  };

  const sortedSchedules = [...data.schedules].sort((a, b) =>
    a.startTime.localeCompare(b.startTime)
  );

  const filteredList =
    selectedDayFilter === "전체"
      ? sortedSchedules
      : sortedSchedules.filter((s) => s.days.includes(selectedDayFilter));

  return (
    <div className="space-y-5">
      {/* 상단 컨트롤 */}
      <div className="flex flex-col gap-3 rounded-3xl border border-stone-200/80 bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div>
          <h2 className="flex items-center gap-2 text-xl font-bold text-stone-800">
            <CalendarRange className="h-5 w-5 text-amber-500" />
            주간 학원 시간표
          </h2>
          <p className="mt-0.5 text-sm text-stone-500">
            총 {data.schedules.length}개 학원 · 카드를 눌러 수정하거나 새 학원을
            추가하세요.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-2xl border border-stone-200 bg-stone-50 p-1">
            <button
              type="button"
              onClick={() => setViewMode("weekly")}
              className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition sm:text-sm ${
                viewMode === "weekly"
                  ? "bg-white text-stone-900 shadow-xs"
                  : "text-stone-500 hover:text-stone-800"
              }`}
            >
              <LayoutGrid className="h-4 w-4" />
              주간 표
            </button>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition sm:text-sm ${
                viewMode === "list"
                  ? "bg-white text-stone-900 shadow-xs"
                  : "text-stone-500 hover:text-stone-800"
              }`}
            >
              <List className="h-4 w-4" />
              목록 보기
            </button>
          </div>

          <button
            type="button"
            onClick={() => openAddModal()}
            className="inline-flex items-center gap-1.5 rounded-2xl bg-amber-500 px-4 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-amber-600"
          >
            <Plus className="h-4 w-4" />
            학원 추가
          </button>
        </div>
      </div>

      {/* 주간 표 뷰 */}
      {viewMode === "weekly" ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-7">
          {DAYS_OF_WEEK.map((day) => {
            const items = sortedSchedules.filter((s) => s.days.includes(day));
            const isWeekend = day === "토" || day === "일";
            return (
              <div
                key={day}
                className={`flex flex-col rounded-3xl border p-3.5 ${
                  isWeekend
                    ? "border-amber-200/70 bg-amber-50/30"
                    : "border-stone-200/80 bg-white"
                }`}
              >
                <div className="mb-3 flex items-center justify-between border-b border-stone-100 pb-2">
                  <span
                    className={`text-base font-bold ${
                      day === "일"
                        ? "text-rose-600"
                        : day === "토"
                        ? "text-sky-700"
                        : "text-stone-800"
                    }`}
                  >
                    {day}요일
                  </span>
                  <button
                    type="button"
                    onClick={() => openAddModal(day)}
                    className="flex h-7 w-7 items-center justify-center rounded-full text-stone-400 transition hover:bg-amber-100 hover:text-amber-700"
                    aria-label={`${day}요일 학원 추가`}
                    title={`${day}요일 학원 추가`}
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>

                {items.length === 0 ? (
                  <p className="py-6 text-center text-xs text-stone-400">
                    일정 없음
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {items.map((item) => {
                      const style = SUBJECT_STYLES[item.subject];
                      return (
                        <div
                          key={`${day}-${item.id}`}
                          onClick={() => openEditModal(item)}
                          role="button"
                          tabIndex={0}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                              e.preventDefault();
                              openEditModal(item);
                            }
                          }}
                          className={`cursor-pointer rounded-2xl border p-3 transition hover:shadow-sm ${style.cardBorder} ${style.softBg}`}
                        >
                          <div className="flex items-center justify-between gap-1">
                            <SubjectBadge subject={item.subject} size="sm" />
                            <span className="text-[11px] font-semibold text-stone-500">
                              {item.startTime}
                            </span>
                          </div>
                          <p className="mt-1.5 text-sm font-bold leading-snug text-stone-900">
                            {item.academyName}
                          </p>
                          <p className="mt-1 text-xs font-medium text-stone-600">
                            {item.startTime}~{item.endTime}
                          </p>
                          {item.prepNote && (
                            <p className="mt-1.5 line-clamp-2 text-[11px] leading-relaxed text-stone-500">
                              {item.prepNote}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        /* 목록 뷰 */
        <div className="space-y-4">
          <div className="flex flex-wrap gap-1.5">
            {(["전체", ...DAYS_OF_WEEK] as const).map((day) => {
              const active = selectedDayFilter === day;
              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => setSelectedDayFilter(day)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition sm:text-sm ${
                    active
                      ? "bg-stone-800 text-white"
                      : "border border-stone-200 bg-white text-stone-600 hover:bg-stone-100"
                  }`}
                >
                  {day === "전체" ? "전체 요일" : `${day}요일`}
                </button>
              );
            })}
          </div>

          {filteredList.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-stone-300 bg-white py-12 text-center text-sm text-stone-500">
              선택한 요일에 등록된 학원 일정이 없습니다.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
              {filteredList.map((item) => {
                const style = SUBJECT_STYLES[item.subject];
                return (
                  <article
                    key={item.id}
                    className={`rounded-3xl border bg-white p-5 shadow-xs ${style.cardBorder}`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <SubjectBadge subject={item.subject} />
                          <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-xs font-bold text-stone-700">
                            매주 {item.days.join("·")}
                          </span>
                        </div>
                        <h3 className="mt-2 text-lg font-bold text-stone-900">
                          {item.academyName}
                        </h3>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEditModal(item)}
                          className="flex h-9 w-9 items-center justify-center rounded-xl text-stone-500 transition hover:bg-stone-100 hover:text-stone-800"
                          aria-label={`${item.academyName} 수정`}
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(item)}
                          className="flex h-9 w-9 items-center justify-center rounded-xl text-stone-400 transition hover:bg-rose-50 hover:text-rose-600"
                          aria-label={`${item.academyName} 삭제`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    <p className="mt-2 flex items-center gap-1.5 text-sm font-semibold text-stone-700">
                      <Clock className="h-4 w-4 text-amber-600" />
                      {item.startTime} ~ {item.endTime}
                    </p>

                    <div className="mt-3 space-y-1.5 text-sm text-stone-600">
                      {item.shuttleInfo && (
                        <div className="flex items-start gap-2 rounded-xl bg-stone-50 px-3 py-2">
                          <Bus className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                          <span>{item.shuttleInfo}</span>
                        </div>
                      )}
                      {item.prepNote && (
                        <div className="flex items-start gap-2 rounded-xl bg-amber-50/60 px-3 py-2">
                          <Backpack className="mt-0.5 h-4 w-4 shrink-0 text-orange-600" />
                          <span>{item.prepNote}</span>
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* 학원 추가/수정 모달 */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? "학원 일정 수정" : "새 학원 일정 추가"}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && (
            <p className="rounded-xl bg-rose-50 px-3.5 py-2.5 text-sm font-semibold text-rose-700">
              {formError}
            </p>
          )}

          <div>
            <label className="block text-sm font-bold text-stone-700">
              과목
            </label>
            <div className="mt-2 flex flex-wrap gap-2">
              {SUBJECT_OPTIONS.map((subj) => (
                <button
                  key={subj}
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, subject: subj }))}
                  className={`rounded-full px-3.5 py-1.5 text-sm font-bold transition ${
                    form.subject === subj
                      ? "bg-stone-800 text-white"
                      : "border border-stone-200 bg-stone-50 text-stone-700 hover:bg-stone-100"
                  }`}
                >
                  {subj}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label
              htmlFor="sch-academy-name"
              className="block text-sm font-bold text-stone-700"
            >
              학원 이름 *
            </label>
            <input
              id="sch-academy-name"
              type="text"
              value={form.academyName}
              onChange={(e) =>
                setForm((f) => ({ ...f, academyName: e.target.value }))
              }
              placeholder="예: 생각나무 수학학원"
              className="mt-1.5 w-full rounded-2xl border border-stone-300 px-4 py-2.5 text-sm focus:border-amber-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-stone-700">
              수업 요일 *
            </label>
            <div className="mt-2 flex flex-wrap gap-2">
              {DAYS_OF_WEEK.map((day) => {
                const active = form.days.includes(day);
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => toggleDayInForm(day)}
                    className={`flex h-10 w-10 items-center justify-center rounded-xl text-sm font-bold transition ${
                      active
                        ? "bg-amber-500 text-white shadow-xs"
                        : "border border-stone-200 bg-stone-50 text-stone-600 hover:bg-stone-100"
                    }`}
                  >
                    {day}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="sch-start-time"
                className="block text-sm font-bold text-stone-700"
              >
                등원 시간
              </label>
              <input
                id="sch-start-time"
                type="time"
                value={form.startTime}
                onChange={(e) =>
                  setForm((f) => ({ ...f, startTime: e.target.value }))
                }
                className="mt-1.5 w-full rounded-2xl border border-stone-300 px-3.5 py-2.5 text-sm focus:border-amber-500 focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="sch-end-time"
                className="block text-sm font-bold text-stone-700"
              >
                하원 시간
              </label>
              <input
                id="sch-end-time"
                type="time"
                value={form.endTime}
                onChange={(e) =>
                  setForm((f) => ({ ...f, endTime: e.target.value }))
                }
                className="mt-1.5 w-full rounded-2xl border border-stone-300 px-3.5 py-2.5 text-sm focus:border-amber-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="sch-shuttle"
              className="block text-sm font-bold text-stone-700"
            >
              셔틀 · 이동 알림 메모
            </label>
            <input
              id="sch-shuttle"
              type="text"
              value={form.shuttleInfo}
              onChange={(e) =>
                setForm((f) => ({ ...f, shuttleInfo: e.target.value }))
              }
              placeholder="예: 등원 15:05 정문 셔틀 / 하원 픽업"
              className="mt-1.5 w-full rounded-2xl border border-stone-300 px-4 py-2.5 text-sm focus:border-amber-500 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="sch-prep"
              className="block text-sm font-bold text-stone-700"
            >
              준비물 메모
            </label>
            <textarea
              id="sch-prep"
              rows={2}
              value={form.prepNote}
              onChange={(e) =>
                setForm((f) => ({ ...f, prepNote: e.target.value }))
              }
              placeholder="예: 교재, 오답노트, 실내화 챙기기"
              className="mt-1.5 w-full rounded-2xl border border-stone-300 px-4 py-2.5 text-sm focus:border-amber-500 focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-between gap-2 pt-2">
            {editingId ? (
              <button
                type="button"
                onClick={() => {
                  const target = data.schedules.find((s) => s.id === editingId);
                  if (target) {
                    setModalOpen(false);
                    handleDelete(target);
                  }
                }}
                className="rounded-2xl border border-rose-200 px-4 py-2.5 text-sm font-bold text-rose-600 transition hover:bg-rose-50"
              >
                삭제
              </button>
            ) : (
              <div />
            )}

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-2xl border border-stone-200 px-4 py-2.5 text-sm font-semibold text-stone-600 hover:bg-stone-50"
              >
                취소
              </button>
              <button
                type="submit"
                className="rounded-2xl bg-amber-500 px-5 py-2.5 text-sm font-bold text-white shadow-xs hover:bg-amber-600"
              >
                {editingId ? "수정 저장" : "일정 등록"}
              </button>
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
}
