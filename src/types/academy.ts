export type DayOfWeek = "월" | "화" | "수" | "목" | "금" | "토" | "일";

export type SubjectType =
  | "수학"
  | "영어"
  | "국어"
  | "태권도"
  | "피아노"
  | "미술"
  | "코딩"
  | "기타";

export type WrongCause =
  | "계산 실수"
  | "개념 부족"
  | "문제 잘못 읽음"
  | "단위·서술형 실수"
  | "시간 부족";

export type ReviewStatus = "미완료" | "1회 복습" | "완벽 이해";

export type NavTab = "today" | "timetable" | "progress" | "wrong-notes";

export interface AcademyScheduleItem {
  id: string;
  subject: SubjectType;
  academyName: string;
  days: DayOfWeek[];
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  shuttleInfo: string;
  prepNote: string;
}

export interface DailyAttendanceStatus {
  attended: boolean;
  dismissed: boolean;
  attendedAt?: string;
  dismissedAt?: string;
}

export type AttendanceMap = Record<string, Record<string, DailyAttendanceStatus>>;
// AttendanceMap[dateKeyYYYYMMDD][scheduleId]

export interface ClassProgressItem {
  id: string;
  subject: SubjectType;
  academyName: string;
  bookTitle: string;
  unitName: string;
  progressPercent: number;
  homework: string;
  homeworkDone: boolean;
  teacherFeedback: string;
  updatedAt: string; // YYYY-MM-DD
}

export interface WrongAnswerNote {
  id: string;
  subject: SubjectType;
  unitName: string;
  wrongDate: string; // YYYY-MM-DD
  cause: WrongCause;
  title: string;
  memo: string;
  reviewStatus: ReviewStatus;
  imageDataUrl?: string;
}

export interface ChildProfile {
  name: string;
  grade: string;
}

export interface AcademyAppData {
  profile: ChildProfile;
  schedules: AcademyScheduleItem[];
  attendance: AttendanceMap;
  progressList: ClassProgressItem[];
  wrongNotes: WrongAnswerNote[];
}
