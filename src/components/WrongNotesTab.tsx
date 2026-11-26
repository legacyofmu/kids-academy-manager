"use client";

import { useRef, useState } from "react";
import {
  Camera,
  CheckCircle2,
  NotebookPen,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Trash2,
  X,
  ZoomIn,
} from "lucide-react";
import { Modal } from "@/components/Modal";
import { SubjectBadge } from "@/components/SubjectBadge";
import { useAcademy } from "@/context/AcademyContext";
import {
  REVIEW_STATUS_OPTIONS,
  SUBJECT_OPTIONS,
  SUBJECT_STYLES,
  WRONG_CAUSE_OPTIONS,
  formatLocalDateKey,
} from "@/data/sampleData";
import { compressImageFile } from "@/lib/storage";
import type {
  ReviewStatus,
  SubjectType,
  WrongAnswerNote,
  WrongCause,
} from "@/types/academy";

interface WrongNoteFormState {
  subject: SubjectType;
  unitName: string;
  wrongDate: string;
  cause: WrongCause;
  title: string;
  memo: string;
  reviewStatus: ReviewStatus;
  imageDataUrl?: string;
}

function getReviewBadgeStyle(status: ReviewStatus): string {
  switch (status) {
    case "미완료":
      return "bg-rose-100 text-rose-800 border-rose-200";
    case "1회 복습":
      return "bg-amber-100 text-amber-800 border-amber-200";
    case "완벽 이해":
      return "bg-emerald-100 text-emerald-800 border-emerald-200";
  }
}

export function WrongNotesTab() {
  const {
    data,
    addWrongNote,
    updateWrongNote,
    cycleWrongNoteStatus,
    deleteWrongNote,
  } = useAcademy();

  const [subjectFilter, setSubjectFilter] = useState<SubjectType | "전체">("전체");
  const [statusFilter, setStatusFilter] = useState<ReviewStatus | "전체">("전체");
  const [causeFilter, setCauseFilter] = useState<WrongCause | "전체">("전체");
  const [searchQuery, setSearchQuery] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [previewImage, setPreviewImage] = useState<{
    src: string;
    title: string;
  } | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [form, setForm] = useState<WrongNoteFormState>(() => ({
    subject: "수학",
    unitName: "",
    wrongDate: formatLocalDateKey(new Date()),
    cause: "계산 실수",
    title: "",
    memo: "",
    reviewStatus: "미완료",
    imageDataUrl: undefined,
  }));

  if (!data) return null;

  const countsByStatus: Record<ReviewStatus, number> = {
    미완료: data.wrongNotes.filter((n) => n.reviewStatus === "미완료").length,
    "1회 복습": data.wrongNotes.filter((n) => n.reviewStatus === "1회 복습")
      .length,
    "완벽 이해": data.wrongNotes.filter((n) => n.reviewStatus === "완벽 이해")
      .length,
  };

  const filteredNotes = data.wrongNotes.filter((note) => {
    if (subjectFilter !== "전체" && note.subject !== subjectFilter) return false;
    if (statusFilter !== "전체" && note.reviewStatus !== statusFilter)
      return false;
    if (causeFilter !== "전체" && note.cause !== causeFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      const hit =
        note.title.toLowerCase().includes(q) ||
        note.unitName.toLowerCase().includes(q) ||
        note.memo.toLowerCase().includes(q);
      if (!hit) return false;
    }
    return true;
  });

  const openAddModal = () => {
    setEditingId(null);
    setForm({
      subject: "수학",
      unitName: "",
      wrongDate: formatLocalDateKey(new Date()),
      cause: "계산 실수",
      title: "",
      memo: "",
      reviewStatus: "미완료",
      imageDataUrl: undefined,
    });
    setFormError(null);
    setModalOpen(true);
  };

  const openEditModal = (note: WrongAnswerNote) => {
    setEditingId(note.id);
    setForm({
      subject: note.subject,
      unitName: note.unitName,
      wrongDate: note.wrongDate,
      cause: note.cause,
      title: note.title,
      memo: note.memo,
      reviewStatus: note.reviewStatus,
      imageDataUrl: note.imageDataUrl,
    });
    setFormError(null);
    setModalOpen(true);
  };

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    setFormError(null);
    try {
      const compressed = await compressImageFile(file);
      setForm((f) => ({ ...f, imageDataUrl: compressed }));
    } catch {
      setFormError("사진을 불러오는 중 문제가 발생했습니다. 다른 이미지를 선택해 주세요.");
    } finally {
      setUploadingImage(false);
      e.target.value = "";
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.unitName.trim()) {
      setFormError("단원명과 문제 제목(요약)을 입력해 주세요.");
      return;
    }

    const payload = {
      subject: form.subject,
      unitName: form.unitName.trim(),
      wrongDate: form.wrongDate,
      cause: form.cause,
      title: form.title.trim(),
      memo: form.memo.trim(),
      reviewStatus: form.reviewStatus,
      imageDataUrl: form.imageDataUrl,
    };

    if (editingId) {
      updateWrongNote(editingId, payload);
    } else {
      addWrongNote(payload);
    }
    setModalOpen(false);
  };

  const handleDelete = (note: WrongAnswerNote) => {
    if (window.confirm(`'${note.title}' 오답노트를 삭제할까요?`)) {
      deleteWrongNote(note.id);
    }
  };

  return (
    <div className="space-y-5">
      {/* 상단 요약 */}
      <section className="rounded-3xl border border-rose-200/80 bg-gradient-to-br from-rose-50/70 via-white to-amber-50/50 p-5 shadow-xs">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="flex items-center gap-2 text-xl font-bold text-stone-800">
              <NotebookPen className="h-5 w-5 text-rose-500" />
              오답노트 & 다시 풀기
            </h2>
            <p className="mt-1 text-sm text-stone-600">
              틀린 이유를 태그로 정리하고 복습 상태를 체크해 완벽하게 내 것으로
              만들어요.
            </p>
          </div>

          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center justify-center gap-1.5 rounded-2xl bg-rose-500 px-4 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-rose-600"
          >
            <Plus className="h-4 w-4" />
            오답 기록하기
          </button>
        </div>

        {/* 복습 상태별 카운트 */}
        <div className="mt-4 grid grid-cols-3 gap-2.5">
          {REVIEW_STATUS_OPTIONS.map((status) => {
            const active = statusFilter === status;
            return (
              <button
                key={status}
                type="button"
                onClick={() =>
                  setStatusFilter((prev) => (prev === status ? "전체" : status))
                }
                className={`rounded-2xl border p-3 text-left transition ${
                  active
                    ? "border-stone-800 bg-stone-800 text-white shadow-xs"
                    : "border-stone-200/80 bg-white/90 text-stone-700 hover:bg-stone-50"
                }`}
              >
                <span
                  className={`text-xs font-semibold ${
                    active ? "text-stone-300" : "text-stone-500"
                  }`}
                >
                  {status}
                </span>
                <p className="mt-0.5 text-lg font-extrabold">
                  {countsByStatus[status]}건
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* 필터 & 검색 */}
      <section className="space-y-3 rounded-3xl border border-stone-200/80 bg-white p-4 shadow-xs">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="단원명, 문제 요약, 풀이 메모 검색..."
            className="w-full rounded-2xl border border-stone-200 bg-stone-50 py-2.5 pl-10 pr-4 text-sm focus:border-rose-400 focus:bg-white focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-stone-500">과목:</span>
          {(["전체", ...SUBJECT_OPTIONS] as const).map((subj) => {
            const hasItems =
              subj === "전체" || data.wrongNotes.some((n) => n.subject === subj);
            if (!hasItems) return null;
            const active = subjectFilter === subj;
            return (
              <button
                key={subj}
                type="button"
                onClick={() => setSubjectFilter(subj)}
                className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                  active
                    ? "bg-stone-800 text-white"
                    : "border border-stone-200 bg-stone-50 text-stone-600 hover:bg-stone-100"
                }`}
              >
                {subj}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-stone-500">원인:</span>
          {(["전체", ...WRONG_CAUSE_OPTIONS] as const).map((cause) => {
            const active = causeFilter === cause;
            return (
              <button
                key={cause}
                type="button"
                onClick={() => setCauseFilter(cause)}
                className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                  active
                    ? "bg-rose-500 text-white"
                    : "border border-stone-200 bg-stone-50 text-stone-600 hover:bg-stone-100"
                }`}
              >
                #{cause}
              </button>
            );
          })}
        </div>
      </section>

      {/* 오답 리스트 */}
      {filteredNotes.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-stone-300 bg-white px-6 py-12 text-center">
          <Sparkles className="mx-auto h-9 w-9 text-rose-400" />
          <p className="mt-3 text-base font-bold text-stone-700">
            조건에 맞는 오답노트가 없어요.
          </p>
          <p className="mt-1 text-sm text-stone-500">
            필터를 초기화하거나 새로운 오답 문제를 기록해 보세요.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredNotes.map((note) => {
            const style = SUBJECT_STYLES[note.subject];
            return (
              <article
                key={note.id}
                className={`rounded-3xl border bg-white p-4 shadow-xs sm:p-5 ${style.cardBorder}`}
              >
                <div className="flex flex-col gap-4 md:flex-row md:justify-between">
                  <div className="flex-1 space-y-2.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <SubjectBadge subject={note.subject} />
                      <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-xs font-bold text-stone-700">
                        #{note.cause}
                      </span>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${getReviewBadgeStyle(
                          note.reviewStatus
                        )}`}
                      >
                        {note.reviewStatus}
                      </span>
                      <span className="text-xs font-medium text-stone-400">
                        {note.wrongDate}
                      </span>
                    </div>

                    <div>
                      <p className="text-xs font-semibold text-stone-500">
                        {note.unitName}
                      </p>
                      <h3 className="mt-0.5 text-lg font-bold text-stone-900">
                        {note.title}
                      </h3>
                    </div>

                    {note.memo && (
                      <p className="rounded-2xl bg-stone-50 px-3.5 py-2.5 text-sm leading-relaxed text-stone-700">
                        {note.memo}
                      </p>
                    )}

                    {/* 복습 상태 원터치 세그먼트 */}
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <span className="text-xs font-bold text-stone-500">
                        다시 풀기 체크:
                      </span>
                      <div className="inline-flex rounded-2xl border border-stone-200 bg-stone-50 p-1">
                        {REVIEW_STATUS_OPTIONS.map((status) => {
                          const active = note.reviewStatus === status;
                          return (
                            <button
                              key={status}
                              type="button"
                              onClick={() =>
                                cycleWrongNoteStatus(note.id, status)
                              }
                              className={`flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                                active
                                  ? status === "완벽 이해"
                                    ? "bg-emerald-600 text-white shadow-xs"
                                    : status === "1회 복습"
                                    ? "bg-amber-500 text-white shadow-xs"
                                    : "bg-rose-500 text-white shadow-xs"
                                  : "text-stone-600 hover:bg-white"
                              }`}
                            >
                              {active && status === "완벽 이해" && (
                                <CheckCircle2 className="h-3.5 w-3.5" />
                              )}
                              {status}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* 우측: 문제 사진 썸네일 & 수정/삭제 */}
                  <div className="flex flex-row items-end justify-between gap-3 md:flex-col md:items-end">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEditModal(note)}
                        className="flex h-9 w-9 items-center justify-center rounded-xl text-stone-500 transition hover:bg-stone-100 hover:text-stone-800"
                        aria-label={`${note.title} 수정`}
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(note)}
                        className="flex h-9 w-9 items-center justify-center rounded-xl text-stone-400 transition hover:bg-rose-50 hover:text-rose-600"
                        aria-label={`${note.title} 삭제`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    {note.imageDataUrl && (
                      <button
                        type="button"
                        onClick={() =>
                          setPreviewImage({
                            src: note.imageDataUrl!,
                            title: note.title,
                          })
                        }
                        className="group relative overflow-hidden rounded-2xl border border-stone-200 bg-stone-50"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={note.imageDataUrl}
                          alt={`${note.title} 문제 사진`}
                          className="h-24 w-36 object-cover transition group-hover:scale-105"
                        />
                        <span className="absolute bottom-1.5 right-1.5 flex items-center gap-1 rounded-lg bg-stone-900/75 px-2 py-0.5 text-[11px] font-semibold text-white">
                          <ZoomIn className="h-3 w-3" />
                          확대
                        </span>
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* 오답 등록/수정 모달 */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? "오답노트 수정" : "새 오답노트 기록"}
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

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="wn-unit"
                className="block text-sm font-bold text-stone-700"
              >
                단원명 *
              </label>
              <input
                id="wn-unit"
                type="text"
                value={form.unitName}
                onChange={(e) =>
                  setForm((f) => ({ ...f, unitName: e.target.value }))
                }
                placeholder="예: 3단원. 분수의 덧셈과 뺄셈"
                className="mt-1.5 w-full rounded-2xl border border-stone-300 px-4 py-2.5 text-sm focus:border-rose-400 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="wn-date"
                className="block text-sm font-bold text-stone-700"
              >
                틀린 날짜
              </label>
              <input
                id="wn-date"
                type="date"
                value={form.wrongDate}
                onChange={(e) =>
                  setForm((f) => ({ ...f, wrongDate: e.target.value }))
                }
                className="mt-1.5 w-full rounded-2xl border border-stone-300 px-4 py-2.5 text-sm focus:border-rose-400 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-stone-700">
              오답 원인 태그
            </label>
            <div className="mt-2 flex flex-wrap gap-2">
              {WRONG_CAUSE_OPTIONS.map((cause) => (
                <button
                  key={cause}
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, cause }))}
                  className={`rounded-full px-3 py-1.5 text-xs font-bold transition sm:text-sm ${
                    form.cause === cause
                      ? "bg-rose-500 text-white"
                      : "border border-stone-200 bg-stone-50 text-stone-700 hover:bg-stone-100"
                  }`}
                >
                  #{cause}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label
              htmlFor="wn-title"
              className="block text-sm font-bold text-stone-700"
            >
              문제 제목 / 요약 *
            </label>
            <input
              id="wn-title"
              type="text"
              value={form.title}
              onChange={(e) =>
                setForm((f) => ({ ...f, title: e.target.value }))
              }
              placeholder="예: 대분수 뺄셈에서 받아내림 누락"
              className="mt-1.5 w-full rounded-2xl border border-stone-300 px-4 py-2.5 text-sm focus:border-rose-400 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="wn-memo"
              className="block text-sm font-bold text-stone-700"
            >
              틀린 이유 & 다시 풀기 포인트
            </label>
            <textarea
              id="wn-memo"
              rows={3}
              value={form.memo}
              onChange={(e) => setForm((f) => ({ ...f, memo: e.target.value }))}
              placeholder="아이가 왜 틀렸는지, 다음에 주의할 점을 적어 주세요."
              className="mt-1.5 w-full rounded-2xl border border-stone-300 px-4 py-2.5 text-sm focus:border-rose-400 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-stone-700">
              복습 상태
            </label>
            <div className="mt-2 flex flex-wrap gap-2">
              {REVIEW_STATUS_OPTIONS.map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() =>
                    setForm((f) => ({ ...f, reviewStatus: status }))
                  }
                  className={`rounded-xl px-3.5 py-2 text-xs font-bold transition sm:text-sm ${
                    form.reviewStatus === status
                      ? "bg-stone-800 text-white"
                      : "border border-stone-200 bg-stone-50 text-stone-700 hover:bg-stone-100"
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>

          {/* 문제 사진 업로드 */}
          <div>
            <label className="block text-sm font-bold text-stone-700">
              문제 사진 업로드 (선택)
            </label>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              className="hidden"
            />

            {form.imageDataUrl ? (
              <div className="relative mt-2 overflow-hidden rounded-2xl border border-stone-200 bg-stone-50">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={form.imageDataUrl}
                  alt="업로드된 문제 미리보기"
                  className="max-h-52 w-full object-contain"
                />
                <div className="flex items-center justify-between border-t border-stone-200 bg-white px-3 py-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="text-xs font-bold text-sky-700 hover:underline"
                  >
                    사진 변경하기
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setForm((f) => ({ ...f, imageDataUrl: undefined }))
                    }
                    className="inline-flex items-center gap-1 text-xs font-bold text-rose-600 hover:underline"
                  >
                    <X className="h-3.5 w-3.5" />
                    사진 삭제
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                disabled={uploadingImage}
                onClick={() => fileInputRef.current?.click()}
                className="mt-2 flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-stone-300 bg-stone-50 py-5 text-sm font-semibold text-stone-600 transition hover:border-rose-400 hover:bg-rose-50/40"
              >
                <Camera className="h-5 w-5 text-rose-500" />
                {uploadingImage
                  ? "사진 최적화 중..."
                  : "문제집 사진 찍기 / 파일 선택"}
              </button>
            )}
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
              disabled={uploadingImage}
              className="rounded-2xl bg-rose-500 px-5 py-2.5 text-sm font-bold text-white shadow-xs hover:bg-rose-600 disabled:opacity-50"
            >
              {editingId ? "수정 저장" : "오답 등록"}
            </button>
          </div>
        </form>
      </Modal>

      {/* 사진 확대 라이트박스 모달 */}
      <Modal
        open={Boolean(previewImage)}
        onClose={() => setPreviewImage(null)}
        title={previewImage?.title ?? "문제 사진"}
        maxWidthClass="max-w-2xl"
      >
        {previewImage && (
          <div className="overflow-hidden rounded-2xl border border-stone-200 bg-stone-50">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={previewImage.src}
              alt={previewImage.title}
              className="max-h-[70dvh] w-full object-contain"
            />
          </div>
        )}
      </Modal>
    </div>
  );
}
