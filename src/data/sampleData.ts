import type {
  AcademyAppData,
  DayOfWeek,
  ReviewStatus,
  SubjectType,
  WrongCause,
} from "@/types/academy";

export const DAYS_OF_WEEK: DayOfWeek[] = ["월", "화", "수", "목", "금", "토", "일"];

export const SUBJECT_OPTIONS: SubjectType[] = [
  "수학",
  "영어",
  "국어",
  "태권도",
  "피아노",
  "미술",
  "코딩",
  "기타",
];

export const WRONG_CAUSE_OPTIONS: WrongCause[] = [
  "계산 실수",
  "개념 부족",
  "문제 잘못 읽음",
  "단위·서술형 실수",
  "시간 부족",
];

export const REVIEW_STATUS_OPTIONS: ReviewStatus[] = [
  "미완료",
  "1회 복습",
  "완벽 이해",
];

export interface SubjectStyle {
  badgeBg: string;
  badgeText: string;
  cardBorder: string;
  softBg: string;
  barColor: string;
  dotColor: string;
}

export const SUBJECT_STYLES: Record<SubjectType, SubjectStyle> = {
  수학: {
    badgeBg: "bg-sky-100",
    badgeText: "text-sky-800",
    cardBorder: "border-sky-200",
    softBg: "bg-sky-50/70",
    barColor: "bg-sky-500",
    dotColor: "bg-sky-500",
  },
  영어: {
    badgeBg: "bg-violet-100",
    badgeText: "text-violet-800",
    cardBorder: "border-violet-200",
    softBg: "bg-violet-50/70",
    barColor: "bg-violet-500",
    dotColor: "bg-violet-500",
  },
  국어: {
    badgeBg: "bg-amber-100",
    badgeText: "text-amber-800",
    cardBorder: "border-amber-200",
    softBg: "bg-amber-50/70",
    barColor: "bg-amber-500",
    dotColor: "bg-amber-500",
  },
  태권도: {
    badgeBg: "bg-emerald-100",
    badgeText: "text-emerald-800",
    cardBorder: "border-emerald-200",
    softBg: "bg-emerald-50/70",
    barColor: "bg-emerald-500",
    dotColor: "bg-emerald-500",
  },
  피아노: {
    badgeBg: "bg-rose-100",
    badgeText: "text-rose-800",
    cardBorder: "border-rose-200",
    softBg: "bg-rose-50/70",
    barColor: "bg-rose-400",
    dotColor: "bg-rose-400",
  },
  미술: {
    badgeBg: "bg-pink-100",
    badgeText: "text-pink-800",
    cardBorder: "border-pink-200",
    softBg: "bg-pink-50/70",
    barColor: "bg-pink-400",
    dotColor: "bg-pink-400",
  },
  코딩: {
    badgeBg: "bg-teal-100",
    badgeText: "text-teal-800",
    cardBorder: "border-teal-200",
    softBg: "bg-teal-50/70",
    barColor: "bg-teal-500",
    dotColor: "bg-teal-500",
  },
  기타: {
    badgeBg: "bg-stone-100",
    badgeText: "text-stone-700",
    cardBorder: "border-stone-200",
    softBg: "bg-stone-50",
    barColor: "bg-stone-500",
    dotColor: "bg-stone-500",
  },
};

const SAMPLE_FRACTION_SVG = `data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="340" viewBox="0 0 600 340">
    <rect width="600" height="340" rx="16" fill="#FFFDF9"/>
    <rect x="20" y="20" width="560" height="300" rx="12" fill="#FFFFFF" stroke="#E7E0D6" stroke-width="2"/>
    <text x="44" y="64" font-family="sans-serif" font-size="20" font-weight="700" fill="#334155">[4학년 2학기] 분수의 덧셈과 뺄셈 - 연습 문제 12번</text>
    <line x1="44" y1="82" x2="556" y2="82" stroke="#F1ECE4" stroke-width="2"/>
    <text x="44" y="128" font-family="sans-serif" font-size="26" font-weight="700" fill="#0F172A">계산해 보세요:   3  1/4  -  1  3/4  =  ?</text>
    <rect x="44" y="160" width="240" height="120" rx="10" fill="#FEF2F2" stroke="#FECACA" stroke-width="2"/>
    <text x="64" y="194" font-family="sans-serif" font-size="17" font-weight="700" fill="#DC2626">내가 쓴 답 (오답)</text>
    <text x="64" y="232" font-family="sans-serif" font-size="22" font-weight="700" fill="#991B1B">2  2/4  (자연수 받아내림 X)</text>
    <rect x="316" y="160" width="240" height="120" rx="10" fill="#F0FDF4" stroke="#BBF7D0" stroke-width="2"/>
    <text x="336" y="194" font-family="sans-serif" font-size="17" font-weight="700" fill="#15803D">올바른 풀이</text>
    <text x="336" y="226" font-family="sans-serif" font-size="18" font-weight="700" fill="#166534">3 1/4 = 2 5/4 로 바꾼 뒤</text>
    <text x="336" y="256" font-family="sans-serif" font-size="20" font-weight="700" fill="#166534">2 5/4 - 1 3/4 = 1 2/4</text>
  </svg>`
)}`;

export function formatLocalDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getKoreanDayOfWeek(date: Date): DayOfWeek {
  const map: DayOfWeek[] = ["일", "월", "화", "수", "목", "금", "토"];
  return map[date.getDay()];
}

export function createInitialSampleData(now = new Date()): AcademyAppData {
  const todayKey = formatLocalDateKey(now);
  const twoDaysAgo = new Date(now);
  twoDaysAgo.setDate(now.getDate() - 2);
  const fiveDaysAgo = new Date(now);
  fiveDaysAgo.setDate(now.getDate() - 5);
  const sevenDaysAgo = new Date(now);
  sevenDaysAgo.setDate(now.getDate() - 7);

  return {
    profile: {
      name: "지우",
      grade: "초등 4학년",
    },
    schedules: [
      {
        id: "sch-math-1",
        subject: "수학",
        academyName: "생각나무 수학학원",
        days: ["월", "수", "금"],
        startTime: "15:20",
        endTime: "16:50",
        shuttleInfo: "등원 15:05 정문 셔틀 / 하원 도보",
        prepNote: "쎈 연산 7권, 오답노트, 30cm 자 챙기기",
      },
      {
        id: "sch-eng-1",
        subject: "영어",
        academyName: "해피잉글리시 어학원",
        days: ["화", "목"],
        startTime: "15:30",
        endTime: "17:00",
        shuttleInfo: "등원 도보 / 하원 엄마 픽업 (17:05)",
        prepNote: "리딩 워크북, Unit 5 영단어 암기 카드",
      },
      {
        id: "sch-tae-1",
        subject: "태권도",
        academyName: "청룡 태권도장",
        days: ["월", "화", "목", "금"],
        startTime: "17:20",
        endTime: "18:20",
        shuttleInfo: "18:25 도장 셔틀 단지 앞 하차",
        prepNote: "도복, 개인 물통, 줄넘기 (금요일 심사 연습)",
      },
      {
        id: "sch-kor-1",
        subject: "국어",
        academyName: "꿈나무 독서논술",
        days: ["수"],
        startTime: "17:10",
        endTime: "18:30",
        shuttleInfo: "수학학원 끝나고 도보 이동 (5분 거리)",
        prepNote: "이번 주 선정 도서 '마당을 나온 암탉' 읽기",
      },
      {
        id: "sch-art-1",
        subject: "미술",
        academyName: "달빛 스케치 미술",
        days: ["토"],
        startTime: "10:30",
        endTime: "12:00",
        shuttleInfo: "아빠 등·하원 픽업",
        prepNote: "앞치마와 수채화 붓 세트 (학원 보관 중)",
      },
    ],
    attendance: {
      [todayKey]: {
        "sch-eng-1": {
          attended: true,
          dismissed: false,
          attendedAt: "15:28",
        },
        "sch-math-1": {
          attended: true,
          dismissed: true,
          attendedAt: "15:18",
          dismissedAt: "16:52",
        },
      },
    },
    progressList: [
      {
        id: "prog-math-1",
        subject: "수학",
        academyName: "생각나무 수학학원",
        bookTitle: "최상위 쎈 연산 4-2",
        unitName: "3단원. 분수의 덧셈과 뺄셈",
        progressPercent: 72,
        homework: "연산 p.64~67 풀고 틀린 문제 색연필로 다시 풀기",
        homeworkDone: false,
        teacherFeedback:
          "분모가 같은 분수 덧셈은 아주 정확해요. 대분수 뺄셈에서 자연수 받아내림만 한 번 더 확인하면 완벽합니다!",
        updatedAt: todayKey,
      },
      {
        id: "prog-eng-1",
        subject: "영어",
        academyName: "해피잉글리시 어학원",
        bookTitle: "Bricks Reading 150 (Level 2)",
        unitName: "Unit 6. Animals in Winter",
        progressPercent: 58,
        homework: "본문 음원 3번 듣고 따라 읽기 + 단어 15개 뜻 쓰기",
        homeworkDone: true,
        teacherFeedback:
          "지문 핵심 문장 찾기 속도가 빨라졌습니다. 소리 내어 읽을 때 발음이 한결 자연스러워졌어요.",
        updatedAt: formatLocalDateKey(twoDaysAgo),
      },
      {
        id: "prog-kor-1",
        subject: "국어",
        academyName: "꿈나무 독서논술",
        bookTitle: "초등 문해력 비문학 독해 4단계",
        unitName: "2장. 과학·환경 글의 중심 문장 찾기",
        progressPercent: 85,
        homework: "독서 감상문 3줄 요약 노트 작성해 오기",
        homeworkDone: false,
        teacherFeedback:
          "문단별 핵심 낱말에 밑줄 긋는 습관이 잘 잡혔어요. 자기 생각을 한 문장 더 길게 적어보면 좋겠습니다.",
        updatedAt: formatLocalDateKey(fiveDaysAgo),
      },
      {
        id: "prog-tae-1",
        subject: "태권도",
        academyName: "청룡 태권도장",
        bookTitle: "품새 4장 · 발차기 기본기",
        unitName: "태극 4장 연결 동작 & 2단 줄넘기",
        progressPercent: 90,
        homework: "집에서 하루 10분 스트레칭 및 줄넘기 50회",
        homeworkDone: true,
        teacherFeedback:
          "다음 달 승품 심사를 앞두고 기합 소리와 절도가 아주 좋아졌습니다.",
        updatedAt: formatLocalDateKey(twoDaysAgo),
      },
    ],
    wrongNotes: [
      {
        id: "wn-1",
        subject: "수학",
        unitName: "3단원. 분수의 덧셈과 뺄셈",
        wrongDate: formatLocalDateKey(twoDaysAgo),
        cause: "계산 실수",
        title: "3과 1/4 - 1과 3/4 대분수 받아내림 계산 실수",
        memo: "분수끼리 뺄 수 없을 때 자연수 3에서 1을 빌려와 2와 5/4로 고쳐야 하는데, 자연수만 줄이고 분자를 그대로 두었음.",
        reviewStatus: "미완료",
        imageDataUrl: SAMPLE_FRACTION_SVG,
      },
      {
        id: "wn-2",
        subject: "수학",
        unitName: "2단원. 삼각형의 성질",
        wrongDate: formatLocalDateKey(fiveDaysAgo),
        cause: "문제 잘못 읽음",
        title: "'이등변삼각형이 아닌 것'을 고르는 문제에서 맞는 것 선택",
        memo: "문제 마지막의 '아닌 것'에 동그라미를 치지 않고 급하게 1번을 골랐음. 문제 끝부분 밑줄 긋기 연습!",
        reviewStatus: "1회 복습",
      },
      {
        id: "wn-3",
        subject: "영어",
        unitName: "Unit 5. Past Tense Verbs",
        wrongDate: formatLocalDateKey(fiveDaysAgo),
        cause: "개념 부족",
        title: "불규칙 과거형 (go → went, eat → ate) 철자 혼동",
        memo: "go의 과거형을 goed로 적음. 자주 쓰는 불규칙 동사 10개 포스트잇에 적어 책상 앞에 붙여두기.",
        reviewStatus: "1회 복습",
      },
      {
        id: "wn-4",
        subject: "국어",
        unitName: "비문학 독해 4단원",
        wrongDate: formatLocalDateKey(sevenDaysAgo),
        cause: "단위·서술형 실수",
        title: "문단의 중심 문장을 한 문장으로 옮겨 적기 누락",
        memo: "핵심 단어만 적고 서술형 문장으로 끝맺지 않아 부분 감점. 지문에서 근거 문장을 그대로 찾아 쓰기.",
        reviewStatus: "완벽 이해",
      },
    ],
  };
}
