export interface StudentAttendanceRecord {
  studentId: string;
  fullName: string;
  avatarUrl?: string;
  gradeLevel: number;
  isPresent: boolean;
  scoreFoxes: number;
  grade?: string;
  teacherComment: string;
}

export interface TeacherLesson {
  id: string;
  datetime: string;
  durationMinutes: number;
  classroomName: string;
  teacherId: string;
  teacherName: string;
  groupId: string;
  groupName: string;
  courseId?: string;
  courseTitle: string;
  courseType?: "SS" | "ENT";
  gradeLevel: number;
  status: "planned" | "draft" | "conducted" | "expired";
  unlockedByAdmin: boolean;
  unlockExpiresAt?: string;
  deadlineAt: string;
  topic: string;
  homeworkText: string;
  accruedSalary: number;
  ratePerLesson: number;
  rateSs?: number;
  rateEnt?: number;
  students: StudentAttendanceRecord[];
}

export interface TeacherStats {
  id: string;
  fullName: string;
  ratePerLesson: number;
  rateSs?: number;
  rateEnt?: number;
  currentMonthEarned: number;
  conductedLessonsCount: number;
  upcomingLessonsCount: number;
  draftLessonsCount: number;
  payoutHistory: {
    month: string;
    lessonsCount: number;
    amount: number;
    status: "paid" | "processing";
    date: string;
  }[];
}

export const INITIAL_TEACHER: TeacherStats = {
  id: "teacher-101",
  fullName: "Анна Сергеевна Соколова",
  ratePerLesson: 1500,
  currentMonthEarned: 0,
  conductedLessonsCount: 0,
  upcomingLessonsCount: 0,
  draftLessonsCount: 0,
  payoutHistory: [],
};

export const INITIAL_LESSONS: TeacherLesson[] = [
  {
    id: "lesson-01",
    datetime: new Date(Date.now() + 1000 * 60 * 30).toISOString(), // Через 30 минут
    durationMinutes: 60,
    classroomName: "Кабинет 104 (Робототехника)",
    teacherId: "teacher-101",
    teacherName: "Анна Сергеевна",
    groupId: "group-5a",
    groupName: "5-А Класс (Продвинутый)",
    courseTitle: "Олимпиадная математика",
    gradeLevel: 5,
    status: "planned",
    unlockedByAdmin: false,
    deadlineAt: new Date(new Date().setHours(23, 59, 59, 999)).toISOString(),
    topic: "",
    homeworkText: "",
    accruedSalary: 1500,
    ratePerLesson: 1500,
    students: [
      {
        studentId: "s-1",
        fullName: "Михаил Воронов",
        gradeLevel: 5,
        isPresent: false,
        scoreFoxes: 0,
        teacherComment: "",
      },
      {
        studentId: "s-2",
        fullName: "Алиса Романова",
        gradeLevel: 5,
        isPresent: false,
        scoreFoxes: 0,
        teacherComment: "",
      },
      {
        studentId: "s-3",
        fullName: "Артем Смирнов",
        gradeLevel: 5,
        isPresent: false,
        scoreFoxes: 0,
        teacherComment: "",
      },
      {
        studentId: "s-4",
        fullName: "Ева Кузнецова",
        gradeLevel: 5,
        isPresent: false,
        scoreFoxes: 0,
        teacherComment: "",
      },
      {
        studentId: "s-5",
        fullName: "Даниил Попов",
        gradeLevel: 5,
        isPresent: false,
        scoreFoxes: 0,
        teacherComment: "",
      },
    ],
  },
  {
    id: "lesson-02",
    datetime: new Date(Date.now() - 1000 * 60 * 120).toISOString(), // 2 часа назад
    durationMinutes: 60,
    classroomName: "Кабинет 202 (Лаборатория)",
    teacherId: "teacher-101",
    teacherName: "Анна Сергеевна",
    groupId: "group-6b",
    groupName: "6-Б Класс",
    courseTitle: "Логика и алгоритмы",
    gradeLevel: 6,
    status: "draft",
    unlockedByAdmin: false,
    deadlineAt: new Date(new Date().setHours(23, 59, 59, 999)).toISOString(),
    topic: "Рекурсивные алгоритмы и графы",
    homeworkText: "Задачи №14-18 из сборника. Составить граф связей.",
    accruedSalary: 1500,
    ratePerLesson: 1500,
    students: [
      {
        studentId: "s-10",
        fullName: "Иван Дмитриев",
        gradeLevel: 6,
        isPresent: true,
        scoreFoxes: 15,
        teacherComment: "Отлично решил задачу у доски!",
      },
      {
        studentId: "s-11",
        fullName: "София Лебедева",
        gradeLevel: 6,
        isPresent: true,
        scoreFoxes: 10,
        teacherComment: "Активно участвовала в разборе алгоритма.",
      },
      {
        studentId: "s-12",
        fullName: "Максим Орлов",
        gradeLevel: 6,
        isPresent: false,
        scoreFoxes: 0,
        teacherComment: "",
      },
    ],
  },
  {
    id: "lesson-03",
    datetime: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(), // Вчера
    durationMinutes: 60,
    classroomName: "Кабинет 101 (Лекторий)",
    teacherId: "teacher-101",
    teacherName: "Анна Сергеевна",
    groupId: "group-5a",
    groupName: "5-А Класс (Продвинутый)",
    courseTitle: "Олимпиадная математика",
    gradeLevel: 5,
    status: "conducted",
    unlockedByAdmin: false,
    deadlineAt: new Date(Date.now() - 1000 * 60 * 60 * 20).toISOString(),
    topic: "Принцип Дирихле и комбинаторика",
    homeworkText: "Параграф 4, задачи 1-5 на применение принципа ящиков.",
    accruedSalary: 1500,
    ratePerLesson: 1500,
    students: [
      {
        studentId: "s-1",
        fullName: "Михаил Воронов",
        gradeLevel: 5,
        isPresent: true,
        scoreFoxes: 20,
        teacherComment: "Великолепное понимание темы!",
      },
      {
        studentId: "s-2",
        fullName: "Алиса Романова",
        gradeLevel: 5,
        isPresent: true,
        scoreFoxes: 15,
        teacherComment: "Очень хорошая работа.",
      },
      {
        studentId: "s-3",
        fullName: "Артем Смирнов",
        gradeLevel: 5,
        isPresent: true,
        scoreFoxes: 15,
        teacherComment: "Хорошо справился со сложной задачей.",
      },
      {
        studentId: "s-4",
        fullName: "Ева Кузнецова",
        gradeLevel: 5,
        isPresent: false,
        scoreFoxes: 0,
        teacherComment: "",
      },
      {
        studentId: "s-5",
        fullName: "Даниил Попов",
        gradeLevel: 5,
        isPresent: true,
        scoreFoxes: 10,
        teacherComment: "Требуется еще повторить формулы.",
      },
    ],
  },
  {
    id: "lesson-04",
    datetime: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(), // 2 дня назад
    durationMinutes: 60,
    classroomName: "Кабинет 202 (Лаборатория)",
    teacherId: "teacher-101",
    teacherName: "Анна Сергеевна",
    groupId: "group-7a",
    groupName: "7-А Класс",
    courseTitle: "Python и Алгоритмы",
    gradeLevel: 7,
    status: "expired",
    unlockedByAdmin: false,
    deadlineAt: new Date(Date.now() - 1000 * 60 * 60 * 40).toISOString(),
    topic: "Структуры данных: словари и множества",
    homeworkText: "Реализовать телефонную книгу с поиском.",
    accruedSalary: 0,
    ratePerLesson: 1500,
    students: [
      {
        studentId: "s-20",
        fullName: "Кирилл Васильев",
        gradeLevel: 7,
        isPresent: false,
        scoreFoxes: 0,
        teacherComment: "",
      },
      {
        studentId: "s-21",
        fullName: "Полина Зайцева",
        gradeLevel: 7,
        isPresent: false,
        scoreFoxes: 0,
        teacherComment: "",
      },
    ],
  },
];
