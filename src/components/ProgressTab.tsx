"use client";

import { useState } from "react";
import {
  BookMarked,
  CheckSquare,
  MessageCircleHeart,
  Minus,
  Pencil,
  Plus,
  Square,
  Trash2,
  TrendingUp,
} from "lucide-react";
import { Modal } from "@/components/Modal";
import { SubjectBadge } from "@/components/SubjectBadge";
import { useAcademy } from "@/context/AcademyContext";
import { SUBJECT_OPTIONS, SUBJECT_STYLES } from "@/data/sampleData";
import type { ClassProgressItem, SubjectType } from "@/types/academy";

interface ProgressFormState {
  subject: SubjectType;
  academyName: string;
  bookTitle: string;
  unitName: string;
  progressPercent: number;
  homework: string;
  homeworkDone: boolean;
  teacherFeedback: string;
}

const EMPTY_FORM: ProgressFormState = {
  subject: "수학",
  academyName: "",
  bookTitle: "",
  unitName: "",
  progressPercent: 50,
  homework: "",
  homeworkDone: false,
  teacherFeedback: "",
};

export function ProgressTab() {
  const { data, addProgress, updateProgress, deleteProgress } = useAcademy();
  const [subjectFilter, setSubjectFilter] = useState<SubjectType | "전체">("전체");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ProgressFormState>(EMPTY_FORM);
  const [formError, setFormError] = useState<string | null>(null);

  if (!data) return null;

  const availableSubjects = Array.from(
    new Set(data.progressList.map((p) => p.subject))
  );

  const filtered =
    subjectFilter === "전체"
      ? data.progressList
      : data.progressList.filter((p) => p.subject === subjectFilter);

  const avgPercent =
    data.progressList.length > 0
      ? Math.round(
          data.progressList.reduce((acc, cur) => acc + cur.progressPercent, 0) /
            data.progressList.length
        )
      : 0;
  const doneHomeworkCount = data.progressList.filter((p) => p.homeworkDone).length;

  const openAddModal = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormError(null);
    setModalOpen(true);
  };

  const openEditModal = (item: ClassProgressItem) => {
    setEditingId(item.id);
    setForm({
      subject: item.subject,
      academyName: item.academyName,
      bookTitle: item.bookTitle,
      unitName: item.unitName,
      progressPercent: item.progressPercent,
      homework: item.homework,
      homeworkDone: item.homeworkDone,
      teacherFeedback: item.teacherFeedback,
    });
    setFormError(null);
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.bookTitle.trim() || !form.unitName.trim()) {
      setFormError("교재명과 단원명을 모두 입력해 주세요.");
      return;
    }

    const payload = {
      subject: form.subject,
      academyName: form.academyName.trim() || `${form.subject} 학원`,
      bookTitle: form.bookTitle.trim(),
      unitName: form.unitName.trim(),
      progressPercent: Math.min(100, Math.max(0, Number(form.progressPercent) || 0)),
      homework: form.homework.trim(),
      homeworkDone: form.homeworkDone,
      teacherFeedback: form.teacherFeedback.trim(),
    };

    if (editingId) {
      updateProgress(editingId, payload);
    } else {
      addProgress(payload);
    }
    setModalOpen(false);
  };

  const handleDelete = (item: ClassProgressItem) => {
    if (window.confirm(`'${item.bookTitle}' 진도 카드를 삭제할까요?`)) {
      deleteProgress(item.id);
    }
  };

  const adjustProgress = (item: ClassProgressItem, delta: number) => {
    const next = Math.min(100, Math.max(0, item.progressPercent + delta));
    updateProgress(item.id, { progressPercent: next });
  };

  return (
    <div className="space-y-5">
      {/* 상단 요약 */}
      <section className="flex flex-col gap-4 rounded-3xl border border-sky-200/80 bg-gradient-to-br from-sky-50/70 via-white to-indigo-50/50 p-5 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="flex items-center gap-2 text-xl font-bold text-stone-800">
            <TrendingUp className="h-5 w-5 text-sky-600" />
            과목별 수업 진도 & 숙제
          </h2>
          <p className="mt-1 text-sm text-stone-600">
            평균 진도율 <strong className="text-sky-700">{avgPercent}%</strong> ·
            숙제 완료{" "}
            <strong className="text-emerald-700">
              {doneHomeworkCount}/{data.progressList.length}건
            </strong>
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center justify-center gap-1.5 rounded-2xl bg-sky-600 px-4 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-sky-700"
        >
          <Plus className="h-4 w-4" />
          진도 추가
        </button>
      </section>

      {/* 과목 필터 */}
      <div className="flex flex-wrap gap-1.5">
        {(["전체", ...availableSubjects] as const).map((subj) => {
          const active = subjectFilter === subj;
          return (
            <button
              key={subj}
              type="button"
              onClick={() => setSubjectFilter(subj)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition sm:text-sm ${
                active
                  ? "bg-stone-800 text-white"
                  : "border border-stone-200 bg-white text-stone-600 hover:bg-stone-100"
              }`}
            >
              {subj}
            </button>
          );
        })}
      </div>

      {/* 진도 카드 목록 */}
      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-stone-300 bg-white py-12 text-center text-sm text-stone-500">
          등록된 수업 진도가 없습니다. &apos;진도 추가&apos; 버튼으로 첫 진도를 기록해 보세요.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {filtered.map((item) => {
            const style = SUBJECT_STYLES[item.subject];
            return (
              <article
                key={item.id}
                className={`flex flex-col justify-between rounded-3xl border bg-white p-5 shadow-xs ${style.cardBorder}`}
              >
                <div>
                  {/* 헤더 */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <SubjectBadge subject={item.subject} />
                        <span className="text-xs font-semibold text-stone-500">
                          {item.academyName}
                        </span>
                      </div>
                      <h3 className="flex items-center gap-1.5 text-lg font-bold text-stone-900">
                        <BookMarked className="h-4 w-4 shrink-0 text-stone-500" />
                        {item.bookTitle}
                      </h3>
                      <p className="text-sm font-semibold text-stone-700">
                        현재 단원: {item.unitName}
                      </p>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEditModal(item)}
                        className="flex h-9 w-9 items-center justify-center rounded-xl text-stone-500 transition hover:bg-stone-100 hover:text-stone-800"
                        aria-label={`${item.bookTitle} 수정`}
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(item)}
                        className="flex h-9 w-9 items-center justify-center rounded-xl text-stone-400 transition hover:bg-rose-50 hover:text-rose-600"
                        aria-label={`${item.bookTitle} 삭제`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  {/* 진도율 바 + 빠른 조절 */}
                  <div className="mt-4 rounded-2xl bg-stone-50 p-3.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-stone-600">
                        단원 진도율
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => adjustProgress(item, -5)}
                          className="flex h-7 w-7 items-center justify-center rounded-lg border border-stone-200 bg-white text-stone-600 hover:bg-stone-100"
                          aria-label="진도율 5% 감소"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="min-w-[46px] text-center text-base font-extrabold text-stone-900">
                          {item.progressPercent}%
                        </span>
                        <button
                          type="button"
                          onClick={() => adjustProgress(item, 5)}
                          className="flex h-7 w-7 items-center justify-center rounded-lg border border-stone-200 bg-white text-stone-600 hover:bg-stone-100"
                          aria-label="진도율 5% 증가"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                    <div className="mt-2 h-3 w-full overflow-hidden rounded-full bg-stone-200/80">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${style.barColor}`}
                        style={{ width: `${item.progressPercent}%` }}
                      />
                    </div>
                  </div>

                  {/* 숙제 체크 */}
                  {item.homework && (
                    <button
                      type="button"
                      onClick={() =>
                        updateProgress(item.id, {
                          homeworkDone: !item.homeworkDone,
                        })
                      }
                      className={`mt-3.5 flex w-full items-start gap-2.5 rounded-2xl border p-3 text-left transition ${
                        item.homeworkDone
                          ? "border-emerald-200 bg-emerald-50/70"
                          : "border-amber-200 bg-amber-50/60 hover:bg-amber-50"
                      }`}
                    >
                      {item.homeworkDone ? (
                        <CheckSquare className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                      ) : (
                        <Square className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
                      )}
                      <div className="flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-stone-700">
                            학원 숙제
                          </span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                              item.homeworkDone
                                ? "bg-emerald-100 text-emerald-800"
                                : "bg-amber-100 text-amber-800"
                            }`}
                          >
                            {item.homeworkDone ? "숙제 완료" : "진행 중"}
                          </span>
                        </div>
                        <p
                          className={`mt-1 text-sm ${
                            item.homeworkDone
                              ? "text-stone-500 line-through"
                              : "font-medium text-stone-800"
                          }`}
                        >
                          {item.homework}
                        </p>
                      </div>
                    </button>
                  )}

                  {/* 선생님 피드백 */}
                  {item.teacherFeedback && (
                    <div className="mt-3 rounded-2xl border border-stone-200/70 bg-stone-50/70 p-3.5">
                      <p className="flex items-center gap-1.5 text-xs font-bold text-stone-600">
                        <MessageCircleHeart className="h-4 w-4 text-rose-500" />
                        선생님 피드백
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-stone-700">
                        {item.teacherFeedback}
                      </p>
                    </div>
                  )}
                </div>

                <p className="mt-3 text-right text-[11px] text-stone-400">
                  최근 업데이트: {item.updatedAt}
                </p>
              </article>
            );
          })}
        </div>
      )}

      {/* 진도 추가/수정 모달 */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? "수업 진도 수정" : "새 수업 진도 등록"}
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
              htmlFor="prog-academy"
              className="block text-sm font-bold text-stone-700"
            >
              학원 이름
            </label>
            <input
              id="prog-academy"
              type="text"
              value={form.academyName}
              onChange={(e) =>
                setForm((f) => ({ ...f, academyName: e.target.value }))
              }
              placeholder="예: 생각나무 수학학원"
              className="mt-1.5 w-full rounded-2xl border border-stone-300 px-4 py-2.5 text-sm focus:border-sky-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="prog-book"
                className="block text-sm font-bold text-stone-700"
              >
                교재명 *
              </label>
              <input
                id="prog-book"
                type="text"
                value={form.bookTitle}
                onChange={(e) =>
                  setForm((f) => ({ ...f, bookTitle: e.target.value }))
                }
                placeholder="예: 최상위 쎈 연산 4-2"
                className="mt-1.5 w-full rounded-2xl border border-stone-300 px-4 py-2.5 text-sm focus:border-sky-500 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="prog-unit"
                className="block text-sm font-bold text-stone-700"
              >
                현재 단원명 *
              </label>
              <input
                id="prog-unit"
                type="text"
                value={form.unitName}
                onChange={(e) =>
                  setForm((f) => ({ ...f, unitName: e.target.value }))
                }
                placeholder="예: 3단원. 분수의 덧셈과 뺄셈"
                className="mt-1.5 w-full rounded-2xl border border-stone-300 px-4 py-2.5 text-sm focus:border-sky-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label
                htmlFor="prog-percent"
                className="text-sm font-bold text-stone-700"
              >
                진도율
              </label>
              <span className="text-sm font-extrabold text-sky-700">
                {form.progressPercent}%
              </span>
            </div>
            <input
              id="prog-percent"
              type="range"
              min={0}
              max={100}
              step={5}
              value={form.progressPercent}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  progressPercent: Number(e.target.value),
                }))
              }
              className="mt-2 w-full accent-sky-600"
            />
          </div>

          <div>
            <label
              htmlFor="prog-homework"
              className="block text-sm font-bold text-stone-700"
            >
              학원 숙제
            </label>
            <input
              id="prog-homework"
              type="text"
              value={form.homework}
              onChange={(e) =>
                setForm((f) => ({ ...f, homework: e.target.value }))
              }
              placeholder="예: 워크북 p.20~24 풀고 채점하기"
              className="mt-1.5 w-full rounded-2xl border border-stone-300 px-4 py-2.5 text-sm focus:border-sky-500 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="prog-feedback"
              className="block text-sm font-bold text-stone-700"
            >
              선생님 피드백
            </label>
            <textarea
              id="prog-feedback"
              rows={3}
              value={form.teacherFeedback}
              onChange={(e) =>
                setForm((f) => ({ ...f, teacherFeedback: e.target.value }))
              }
              placeholder="선생님이 전달해 주신 학습 피드백을 기록해 주세요."
              className="mt-1.5 w-full rounded-2xl border border-stone-300 px-4 py-2.5 text-sm focus:border-sky-500 focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-2xl border border-stone-200 px-4 py-2.5 text-sm font-semibold text-stone-600 hover:bg-stone-50"
            >
              취소
            </button>
            <button
              type="submit"
              className="rounded-2xl bg-sky-600 px-5 py-2.5 text-sm font-bold text-white shadow-xs hover:bg-sky-700"
            >
              {editingId ? "수정 저장" : "진도 등록"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
