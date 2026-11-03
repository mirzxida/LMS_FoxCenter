export type CourseType = "SS" | "ENT";

export interface AdminTeacher {
  id: string;
  fullName: string;
  login: string;
  password?: string;
  email: string;
  phone: string;
  iin?: string; // ИИН (12 символов)
  address?: string; // Адрес проживания
  education?: string; // Вуз, специальность, степень
  experienceYears?: number; // Общий стаж работы (лет)
  specializationTags?: string; // Основная специализация
  hireDate?: string; // Дата приема на работу
  internalNotes?: string; // Внутренние заметки админов
  rateSs?: number; // Ставка за СС (₸ / 60 мин)
  rateEnt?: number; // Ставка за ЕНТ (₸ / 45 мин)
  ratePerLesson?: number; // Fallback ставка
  isActive: boolean; // Soft delete only
  subject: string;
}

export interface AdminBranch {
  id: string;
  name: string;
  shortName: string;
  address: string;
  phone: string;
  colorBadge: string;
  isActive: boolean;
}

export interface AdminCourse {
  id: string;
  title: string;
  category: string;
  colorCode: string;
  type: CourseType;
  durationMinutes: number;
  isActive?: boolean;
}

export interface AdminClassroom {
  id: string;
  name: string;
  capacity: number;
  equipment: string;
  branchId: string;
  branchName: string;
  isActive?: boolean;
}

export interface AdminGroup {
  id: string;
  name: string;
  gradeLevel: number;
  courseId?: string;
  courseTitle?: string;
  branchId?: string;
  studentCount?: number;
}

export interface AdminLesson {
  id: string;
  datetime: string; // ISO string
  durationMinutes: number;
  branchId: string;
  branchName: string;
  classroomId: string;
  classroomName: string;
  teacherId: string;
  teacherName: string;
  groupId: string;
  groupName: string;
  courseId: string;
  courseTitle: string;
  status: "planned" | "draft" | "conducted" | "expired";
  unlockedByAdmin: boolean;
  unlockExpiresAt?: string;
  deadlineAt: string;
  ignoreConflict: boolean;
  accruedSalary: number;
  ratePerLessonSnapshot: number;
  topic?: string;
}

// ------------------------------------------------------------------------------
// INITIAL MOCK DATA
// ------------------------------------------------------------------------------

export const INITIAL_TEACHERS: AdminTeacher[] = [
  {
    id: "t-1",
    fullName: "Анна Сергеевна Соколова",
    login: "sokolova",
    password: "teacher123",
    email: "sokolova@foxcenter.ru",
    phone: "+7 (999) 111-22-33",
    iin: "940512450123",
    address: "г. Астана, ул. Достык, д. 18, кв. 42",
    education: "КазНУ им. аль-Фараби, Мехмат, Магистр математики",
    experienceYears: 8,
    specializationTags: "Олимпиадная математика, ЕНТ, Высшая алгебра",
    hireDate: "2024-08-15",
    internalNotes: "Старший методист направления. Ведет группы продвинутого уровня.",
    rateSs: 1800,
    rateEnt: 2200,
    ratePerLesson: 1800,
    isActive: true,
    subject: "Олимпиадная математика",
  },
  {
    id: "t-2",
    fullName: "Дмитрий Алексеевич Морозов",
    login: "morozov",
    password: "teacher123",
    email: "morozov@foxcenter.ru",
    phone: "+7 (999) 222-33-44",
    iin: "891104300987",
    address: "г. Астана, пр. Мангилик Ел, д. 30",
    education: "МУИТ (IITU), Информационные системы, Бакалавр",
    experienceYears: 6,
    specializationTags: "Python, Алгоритмы и структуры данных, Робототехника",
    hireDate: "2025-01-10",
    internalNotes: "Курирует проекты робототехники. Доступен по вторникам и четвергам.",
    rateSs: 1700,
    rateEnt: 2100,
    ratePerLesson: 1700,
    isActive: true,
    subject: "Python и Робототехника",
  },
  {
    id: "t-3",
    fullName: "Елена Викторовна Орлова",
    login: "orlova",
    password: "teacher123",
    email: "orlova@foxcenter.ru",
    phone: "+7 (999) 333-44-55",
    iin: "920728400112",
    address: "г. Астана, ул. Сарайшык, д. 5, кв. 11",
    education: "КазУМОиМЯ им. Абылай хана, Переводческое дело, Магистр",
    experienceYears: 5,
    specializationTags: "Английский язык, IELTS Preparation, ЕНТ Английский",
    hireDate: "2025-03-01",
    internalNotes: "Сертификат IELTS 8.5. Ведет интенсивные курсы подготовки к экзаменам.",
    rateSs: 1600,
    rateEnt: 2000,
    ratePerLesson: 1600,
    isActive: true,
    subject: "Английский язык",
  },
  {
    id: "t-4",
    fullName: "Константин Игоревич Волков",
    login: "volkov",
    password: "teacher123",
    email: "volkov@foxcenter.ru",
    phone: "+7 (999) 444-55-66",
    iin: "850215350444",
    address: "г. Астана, ул. Кенесары, д. 40",
    education: "ЕНУ им. Л.Н. Гумилева, Физико-технический факультет",
    experienceYears: 12,
    specializationTags: "Шахматы, Логика, ЕНТ Физика",
    hireDate: "2023-09-01",
    internalNotes: "Бывший преподаватель. Уволился в связи с переездом.",
    rateSs: 1500,
    rateEnt: 1900,
    ratePerLesson: 1500,
    isActive: false, // Бывший учитель (деактивирован) - сохраняем историю выплат
    subject: "Шахматы и логика",
  },
];

// ------------------------------------------------------------------------------
// INITIAL BRANCHES & COURSES (Филиалы и Предметы)
// ------------------------------------------------------------------------------

export const INITIAL_BRANCHES: AdminBranch[] = [
  {
    id: "br-turkestan",
    name: "Туркестан",
    shortName: "Туркестан",
    address: "ул. Туркестан, д. 14",
    phone: "+7 (7172) 77-01-01",
    colorBadge: "bg-purple-100 text-purple-800 border-purple-200",
    isActive: true,
  },
  {
    id: "br-bm",
    name: "БМ",
    shortName: "БМ",
    address: "пр. Кабанбай батыра, д. 28",
    phone: "+7 (7172) 77-01-02",
    colorBadge: "bg-blue-100 text-blue-800 border-blue-200",
    isActive: true,
  },
  {
    id: "br-zhagalau",
    name: "Жагалау",
    shortName: "Жагалау",
    address: "ул. Чингиза Айтматова, д. 36",
    phone: "+7 (7172) 77-01-03",
    colorBadge: "bg-emerald-100 text-emerald-800 border-emerald-200",
    isActive: true,
  },
];

export const INITIAL_COURSES: AdminCourse[] = [
  {
    id: "crs-math",
    title: "Олимпиадная математика",
    category: "Точные науки",
    colorCode: "#7C3AED", // Первичный фиолетовый
    type: "SS",
    durationMinutes: 60,
    isActive: true,
  },
  {
    id: "crs-robotics",
    title: "Python и Робототехника",
    category: "IT и программирование",
    colorCode: "#F97316", // Акцентный оранжевый
    type: "SS",
    durationMinutes: 60,
    isActive: true,
  },
  {
    id: "crs-ent-math",
    title: "Математика ЕНТ",
    category: "ЕНТ подготовка",
    colorCode: "#2563EB", // Синий
    type: "ENT",
    durationMinutes: 45,
    isActive: true,
  },
  {
    id: "crs-english",
    title: "Английский язык",
    category: "Иностранные языки",
    colorCode: "#0D9488", // Teal
    type: "SS",
    durationMinutes: 60,
    isActive: true,
  },
];

export const INITIAL_CLASSROOMS: AdminClassroom[] = [
  {
    id: "c-turk-101",
    name: "Кабинет 101 (Лекторий)",
    capacity: 20,
    equipment: "Проектор, Маркерная доска",
    branchId: "br-turkestan",
    branchName: "Туркестан",
    isActive: true,
  },
  {
    id: "c-turk-102",
    name: "Кабинет 102 (Математика)",
    capacity: 15,
    equipment: "Интерактивная панель SmartBoard",
    branchId: "br-turkestan",
    branchName: "Туркестан",
    isActive: true,
  },
  {
    id: "c-bm-201",
    name: "Кабинет 201 (Робототехника)",
    capacity: 12,
    equipment: "Наборы LEGO SPIKE, ПК, Паяльная станция",
    branchId: "br-bm",
    branchName: "БМ",
    isActive: true,
  },
  {
    id: "c-bm-202",
    name: "Кабинет 202 (Лаборатория)",
    capacity: 16,
    equipment: "Компьютерный класс, VR-гарнитуры",
    branchId: "br-bm",
    branchName: "БМ",
    isActive: true,
  },
  {
    id: "c-zhag-301",
    name: "Кабинет 301 (Старший зал)",
    capacity: 18,
    equipment: "Наушники с микрофонами, Аудиосистема",
    branchId: "br-zhagalau",
    branchName: "Жагалау",
    isActive: true,
  },
  {
    id: "c-zhag-302",
    name: "Кабинет 302 (Шахматный клуб)",
    capacity: 14,
    equipment: "Электронные шахматные часы DGT, Демо-доска",
    branchId: "br-zhagalau",
    branchName: "Жагалау",
    isActive: true,
  },
];

export const INITIAL_GROUPS: AdminGroup[] = [
  {
    id: "g-5a",
    name: "5-А",
    gradeLevel: 5,
    branchId: "br-turkestan",
    studentCount: 8,
  },
  {
    id: "g-5b",
    name: "5-Б",
    gradeLevel: 5,
    branchId: "br-turkestan",
    studentCount: 7,
  },
  {
    id: "g-6a",
    name: "6-А",
    gradeLevel: 6,
    branchId: "br-bm",
    studentCount: 10,
  },
  {
    id: "g-7a",
    name: "7-А",
    gradeLevel: 7,
    branchId: "br-zhagalau",
    studentCount: 6,
  },
  {
    id: "g-7b",
    name: "7-Б",
    gradeLevel: 7,
    branchId: "br-zhagalau",
    studentCount: 9,
  },
];

// Helper: base date generator for consistency
const today = new Date();
const setTime = (hours: number, minutes: number, arg3 = 0, arg4?: number) => {
  const d = new Date(today);
  if (arg4 !== undefined) {
    d.setDate(d.getDate() + arg4);
    d.setHours(hours, minutes, arg3, 0);
  } else {
    d.setDate(d.getDate() + arg3);
    d.setHours(hours, minutes, 0, 0);
  }
  return d.toISOString();
};

export const INITIAL_ADMIN_LESSONS: AdminLesson[] = [
  // Today's lessons across branches, rooms, and teachers
  {
    id: "les-090",
    datetime: setTime(9, 0, 0),
    durationMinutes: 60,
    branchId: "br-turkestan",
    branchName: "Туркестан",
    classroomId: "c-trk-101",
    classroomName: "Кабинет 101 (Лекторий)",
    teacherId: "t-3",
    teacherName: "Елена Викторовна Орлова",
    groupId: "g-5a",
    groupName: "5-А",
    courseId: "crs-english",
    courseTitle: "Английский язык",
    status: "conducted",
    unlockedByAdmin: false,
    deadlineAt: setTime(23, 59, 59, 0),
    ignoreConflict: false,
    accruedSalary: 1400,
    ratePerLessonSnapshot: 1400,
    topic: "Morning Speaking Club: Daily Routine & Idioms",
  },
  {
    id: "les-100",
    datetime: setTime(10, 30, 0),
    durationMinutes: 60,
    branchId: "br-turkestan",
    branchName: "Туркестан",
    classroomId: "c-trk-102",
    classroomName: "Кабинет 102 (Практикум)",
    teacherId: "t-1",
    teacherName: "Анна Сергеевна Соколова",
    groupId: "g-5b",
    groupName: "5-Б",
    courseId: "crs-math",
    courseTitle: "Олимпиадная математика",
    status: "conducted",
    unlockedByAdmin: false,
    deadlineAt: setTime(23, 59, 59, 0),
    ignoreConflict: false,
    accruedSalary: 1500,
    ratePerLessonSnapshot: 1500,
    topic: "Делимость чисел и признаки Паскаля",
  },
  {
    id: "les-120",
    datetime: setTime(12, 0, 0),
    durationMinutes: 60,
    branchId: "br-bm",
    branchName: "БМ",
    classroomId: "c-bm-201",
    classroomName: "Кабинет 201 (IT Лаборатория)",
    teacherId: "t-2",
    teacherName: "Дмитрий Алексеевич Морозов",
    groupId: "g-6a",
    groupName: "6-А",
    courseId: "crs-robotics",
    courseTitle: "Python и Робототехника",
    status: "conducted",
    unlockedByAdmin: false,
    deadlineAt: setTime(23, 59, 59, 0),
    ignoreConflict: false,
    accruedSalary: 1700,
    ratePerLessonSnapshot: 1700,
    topic: "Основы механики зубчатых передач LEGO SPIKE",
  },
  {
    id: "les-101",
    datetime: setTime(14, 0, 0),
    durationMinutes: 60,
    branchId: "br-turkestan",
    branchName: "Туркестан",
    classroomId: "c-trk-102",
    classroomName: "Кабинет 102 (Практикум)",
    teacherId: "t-1",
    teacherName: "Анна Сергеевна Соколова",
    groupId: "g-5a",
    groupName: "5-А",
    courseId: "crs-math",
    courseTitle: "Олимпиадная математика",
    status: "planned",
    unlockedByAdmin: false,
    deadlineAt: setTime(23, 59, 59, 0),
    ignoreConflict: false,
    accruedSalary: 1500,
    ratePerLessonSnapshot: 1500,
    topic: "Теория графов. Эйлеровы пути",
  },
  {
    id: "les-102",
    datetime: setTime(15, 30, 0),
    durationMinutes: 60,
    branchId: "br-bm",
    branchName: "БМ",
    classroomId: "c-bm-201",
    classroomName: "Кабинет 201 (IT Лаборатория)",
    teacherId: "t-2",
    teacherName: "Дмитрий Алексеевич Морозов",
    groupId: "g-6a",
    groupName: "6-А",
    courseId: "crs-robotics",
    courseTitle: "Python и Робототехника",
    status: "draft",
    unlockedByAdmin: false,
    deadlineAt: setTime(23, 59, 59, 0),
    ignoreConflict: false,
    accruedSalary: 1700,
    ratePerLessonSnapshot: 1700,
    topic: "Датчики расстояния и ультразвук",
  },
  {
    id: "les-160",
    datetime: setTime(16, 0, 0),
    durationMinutes: 60,
    branchId: "br-bm",
    branchName: "БМ",
    classroomId: "c-bm-202",
    classroomName: "Кабинет 202 (Математика)",
    teacherId: "t-2",
    teacherName: "Дмитрий Алексеевич Морозов",
    groupId: "g-7a",
    groupName: "7-А",
    courseId: "crs-robotics",
    courseTitle: "Python и Робототехника",
    status: "planned",
    unlockedByAdmin: false,
    deadlineAt: setTime(23, 59, 59, 0),
    ignoreConflict: false,
    accruedSalary: 1700,
    ratePerLessonSnapshot: 1700,
    topic: "Работа с JSON и парсинг API на Python",
  },
  {
    id: "les-110",
    datetime: setTime(17, 0, 0),
    durationMinutes: 60,
    branchId: "br-zhagalau",
    branchName: "Жагалау",
    classroomId: "c-zhag-301",
    classroomName: "Кабинет 301 (Робототехника)",
    teacherId: "t-3",
    teacherName: "Елена Викторовна Орлова",
    groupId: "g-5a",
    groupName: "5-А",
    courseId: "crs-english",
    courseTitle: "Английский язык",
    status: "planned",
    unlockedByAdmin: false,
    deadlineAt: setTime(23, 59, 59, 0),
    ignoreConflict: false,
    accruedSalary: 1400,
    ratePerLessonSnapshot: 1400,
    topic: "Interactive Speaking Club: Technology & AI",
  },
  {
    id: "les-180",
    datetime: setTime(18, 0, 0),
    durationMinutes: 90,
    branchId: "br-zhagalau",
    branchName: "Жагалау",
    classroomId: "c-zhag-302",
    classroomName: "Кабинет 302 (Семинарская)",
    teacherId: "t-4",
    teacherName: "Константин Игоревич Волков",
    groupId: "g-7b",
    groupName: "7-Б",
    courseId: "crs-chess",
    courseTitle: "Шахматы и логика",
    status: "planned",
    unlockedByAdmin: false,
    deadlineAt: setTime(23, 59, 59, 0),
    ignoreConflict: false,
    accruedSalary: 1300,
    ratePerLessonSnapshot: 1300,
    topic: "Позиционная жертва качества и блокада",
  },
  {
    id: "les-190",
    datetime: setTime(19, 0, 0),
    durationMinutes: 60,
    branchId: "br-turkestan",
    branchName: "Туркестан",
    classroomId: "c-trk-101",
    classroomName: "Кабинет 101 (Лекторий)",
    teacherId: "t-1",
    teacherName: "Анна Сергеевна Соколова",
    groupId: "g-5a",
    groupName: "5-А",
    courseId: "crs-math",
    courseTitle: "Олимпиадная математика",
    status: "planned",
    unlockedByAdmin: false,
    deadlineAt: setTime(23, 59, 59, 0),
    ignoreConflict: false,
    accruedSalary: 1500,
    ratePerLessonSnapshot: 1500,
    topic: "Разбор задач Всероссийской олимпиады",
  },
  // Yesterday's conducted lessons
  {
    id: "les-103",
    datetime: setTime(16, 0, -1),
    durationMinutes: 60,
    branchId: "br-turkestan",
    branchName: "Туркестан",
    classroomId: "c-trk-102",
    classroomName: "Кабинет 102 (Практикум)",
    teacherId: "t-1",
    teacherName: "Анна Сергеевна Соколова",
    groupId: "g-5b",
    groupName: "5-Б",
    courseId: "crs-math",
    courseTitle: "Олимпиадная математика",
    status: "conducted",
    unlockedByAdmin: false,
    deadlineAt: setTime(23, 59, 59, -1),
    ignoreConflict: false,
    accruedSalary: 1500,
    ratePerLessonSnapshot: 1500,
    topic: "Принцип Дирихле и комбинаторика",
  },
  {
    id: "les-104",
    datetime: setTime(17, 30, -1),
    durationMinutes: 60,
    branchId: "br-turkestan",
    branchName: "Туркестан",
    classroomId: "c-trk-101",
    classroomName: "Кабинет 101 (Лекторий)",
    teacherId: "t-3",
    teacherName: "Елена Викторовна Орлова",
    groupId: "g-5a",
    groupName: "5-А",
    courseId: "crs-english",
    courseTitle: "Английский язык",
    status: "conducted",
    unlockedByAdmin: false,
    deadlineAt: setTime(23, 59, 59, -1),
    ignoreConflict: false,
    accruedSalary: 1400,
    ratePerLessonSnapshot: 1400,
    topic: "Past Continuous vs Past Simple debate",
  },
  // Expired lessons (Past deadline, requires Admin unlock)
  {
    id: "les-105",
    datetime: setTime(18, 0, -2),
    durationMinutes: 60,
    branchId: "br-bm",
    branchName: "БМ",
    classroomId: "c-bm-202",
    classroomName: "Кабинет 202 (Математика)",
    teacherId: "t-2",
    teacherName: "Дмитрий Алексеевич Морозов",
    groupId: "g-7a",
    groupName: "7-А",
    courseId: "crs-robotics",
    courseTitle: "Python и Робототехника",
    status: "expired",
    unlockedByAdmin: false,
    deadlineAt: setTime(23, 59, 59, -2),
    ignoreConflict: false,
    accruedSalary: 0,
    ratePerLessonSnapshot: 1700,
    topic: "Словари и вложенные структуры в Python",
  },
  {
    id: "les-106",
    datetime: setTime(14, 30, -3),
    durationMinutes: 60,
    branchId: "br-turkestan",
    branchName: "Туркестан",
    classroomId: "c-trk-101",
    classroomName: "Кабинет 101 (Лекторий)",
    teacherId: "t-3",
    teacherName: "Елена Викторовна Орлова",
    groupId: "g-5a",
    groupName: "5-А",
    courseId: "crs-english",
    courseTitle: "Английский язык",
    status: "expired",
    unlockedByAdmin: false,
    deadlineAt: setTime(23, 59, 59, -3),
    ignoreConflict: false,
    accruedSalary: 0,
    ratePerLessonSnapshot: 1400,
    topic: "Present Perfect Tense & Vocabulary",
  },
  // Earlier conducted lessons for historical payroll testing
  {
    id: "les-107",
    datetime: setTime(12, 0, -5),
    durationMinutes: 60,
    branchId: "br-turkestan",
    branchName: "Туркестан",
    classroomId: "c-trk-102",
    classroomName: "Кабинет 102 (Практикум)",
    teacherId: "t-1",
    teacherName: "Анна Сергеевна Соколова",
    groupId: "g-5a",
    groupName: "5-А",
    courseId: "crs-math",
    courseTitle: "Олимпиадная математика",
    status: "conducted",
    unlockedByAdmin: false,
    deadlineAt: setTime(23, 59, 59, -5),
    ignoreConflict: false,
    accruedSalary: 1500,
    ratePerLessonSnapshot: 1500,
    topic: "Логические парадоксы и круги Эйлера",
  },
  {
    id: "les-108",
    datetime: setTime(15, 0, -6),
    durationMinutes: 60,
    branchId: "br-bm",
    branchName: "БМ",
    classroomId: "c-bm-201",
    classroomName: "Кабинет 201 (IT Лаборатория)",
    teacherId: "t-2",
    teacherName: "Дмитрий Алексеевич Морозов",
    groupId: "g-6a",
    groupName: "6-А",
    courseId: "crs-robotics",
    courseTitle: "Python и Робототехника",
    status: "conducted",
    unlockedByAdmin: false,
    deadlineAt: setTime(23, 59, 59, -6),
    ignoreConflict: false,
    accruedSalary: 1700,
    ratePerLessonSnapshot: 1700,
    topic: "Калибровка моторов и сервоприводов",
  },
  {
    id: "les-109",
    datetime: setTime(16, 30, -7),
    durationMinutes: 60,
    branchId: "br-zhagalau",
    branchName: "Жагалау",
    classroomId: "c-zhag-302",
    classroomName: "Кабинет 302 (Семинарская)",
    teacherId: "t-4",
    teacherName: "Константин Игоревич Волков",
    groupId: "g-7b",
    groupName: "7-Б",
    courseId: "crs-chess",
    courseTitle: "Шахматы и логика",
    status: "conducted",
    unlockedByAdmin: false,
    deadlineAt: setTime(23, 59, 59, -7),
    ignoreConflict: false,
    accruedSalary: 1300,
    ratePerLessonSnapshot: 1300,
    topic: "Дебютные ловушки и эндшпиль",
  },
  {
    id: "les-111",
    datetime: setTime(18, 30, -1),
    durationMinutes: 60,
    branchId: "br-zhagalau",
    branchName: "Жагалау",
    classroomId: "c-zhag-302",
    classroomName: "Кабинет 302 (Семинарская)",
    teacherId: "t-4",
    teacherName: "Константин Игоревич Волков",
    groupId: "g-7b",
    groupName: "7-Б",
    courseId: "crs-chess",
    courseTitle: "Шахматы и логика",
    status: "conducted",
    unlockedByAdmin: false,
    deadlineAt: setTime(23, 59, 59, -1),
    ignoreConflict: false,
    accruedSalary: 1300,
    ratePerLessonSnapshot: 1300,
    topic: "Тактические удары и форсированные варианты",
  },
];

// ------------------------------------------------------------------------------
// BUSINESS LOGIC & VALIDATION HELPERS
// ------------------------------------------------------------------------------

export interface ConflictCheckResult {
  hasConflict: boolean;
  teacherConflict?: {
    conflictingLessonId: string;
    teacherName: string;
    lessonTime: string;
    groupName: string;
  };
  classroomConflict?: {
    conflictingLessonId: string;
    classroomName: string;
    lessonTime: string;
    groupName: string;
  };
}

/**
 * Валидация конфликтов расписания в реальном времени.
 * Проверяет пересечение интервалов времени:
 * [StartA, StartA + DurationA] пересекается с [StartB, StartB + DurationB]
 */
export function detectLessonConflicts(
  lessons: AdminLesson[],
  newLesson: {
    id?: string;
    teacherId: string;
    classroomId: string;
    datetime: string;
    durationMinutes: number;
  }
): ConflictCheckResult {
  const newStart = new Date(newLesson.datetime).getTime();
  const newEnd = newStart + newLesson.durationMinutes * 60 * 1000;

  for (const existing of lessons) {
    // Не проверяем урок сам с собой при редактировании
    if (newLesson.id && existing.id === newLesson.id) continue;
    // Игнорируем отмененные или просроченные, если не активны (но проверяем запланированные и черновики)
    if (existing.status === "expired") continue;

    const existStart = new Date(existing.datetime).getTime();
    const existEnd = existStart + existing.durationMinutes * 60 * 1000;

    // Пересечение интервалов: (newStart < existEnd) && (newEnd > existStart)
    const overlaps = newStart < existEnd && newEnd > existStart;

    if (overlaps) {
      if (existing.teacherId === newLesson.teacherId) {
        return {
          hasConflict: true,
          teacherConflict: {
            conflictingLessonId: existing.id,
            teacherName: existing.teacherName,
            lessonTime: new Date(existing.datetime).toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" }),
            groupName: existing.groupName,
          },
        };
      }

      if (existing.classroomId === newLesson.classroomId) {
        return {
          hasConflict: true,
          classroomConflict: {
            conflictingLessonId: existing.id,
            classroomName: existing.classroomName,
            lessonTime: new Date(existing.datetime).toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" }),
            groupName: existing.groupName,
          },
        };
      }
    }
  }

  return { hasConflict: false };
}

/**
 * Расчет ведомости зарплат
 */
export interface TeacherPayrollSummary {
  teacherId: string;
  fullName: string;
  ratePerLesson: number;
  isActive: boolean;
  conductedCount: number;
  expiredCount: number;
  pendingCount: number;
  totalEarned: number;
  lessons: AdminLesson[];
}

export function calculatePayrollReport(
  teachers: AdminTeacher[],
  lessons: AdminLesson[],
  filterTeacherId?: string
): TeacherPayrollSummary[] {
  const result: TeacherPayrollSummary[] = [];

  const targetTeachers = filterTeacherId && filterTeacherId !== "all"
    ? teachers.filter((t) => t.id === filterTeacherId)
    : teachers;

  for (const teacher of targetTeachers) {
    const teacherLessons = lessons.filter((l) => l.teacherId === teacher.id);
    const conducted = teacherLessons.filter((l) => l.status === "conducted");
    const expired = teacherLessons.filter((l) => l.status === "expired");
    const pending = teacherLessons.filter((l) => l.status === "planned" || l.status === "draft");

    const fallbackRate = teacher.ratePerLesson || teacher.rateSs || teacher.rateEnt || 1800;

    // Формула: Сумма уроков со статусом conducted * rate_per_lesson (или accrued_salary)
    const totalEarned = conducted.reduce((sum, l) => sum + (l.accruedSalary || fallbackRate), 0);

    result.push({
      teacherId: teacher.id,
      fullName: teacher.fullName,
      ratePerLesson: fallbackRate,
      isActive: teacher.isActive,
      conductedCount: conducted.length,
      expiredCount: expired.length,
      pendingCount: pending.length,
      totalEarned,
      lessons: teacherLessons,
    });
  }

  return result;
}

/**
 * Генерация CSV отчёта по зарплатам (с UTF-8 BOM для корректного открытия в Excel)
 */
export function generatePayrollCSV(summaries: TeacherPayrollSummary[]): string {
  const bom = "\uFEFF";
  const rows: string[] = [];

  // Заголовок сводного отчёта
  rows.push("СВОДНЫЙ ОТЧЕТ ПО ЗАРАБОТНОЙ ПЛАТЕ ПРЕПОДАВАТЕЛЕЙ FOX CENTER");
  rows.push(`Дата формирования:;${new Date().toLocaleDateString("ru-RU")} ${new Date().toLocaleTimeString("ru-RU")}`);
  rows.push("");
  rows.push("Преподаватель;Статус;Ставка за урок (₸);Проведено уроков;Просрочено;В расписании;ИТОГО НАЧИСЛЕНО (₸)");

  let grandTotal = 0;
  let totalLessons = 0;

  summaries.forEach((s) => {
    grandTotal += s.totalEarned;
    totalLessons += s.conductedCount;
    rows.push(
      `"${s.fullName}";"${s.isActive ? "Активен" : "Деактивирован"}";${s.ratePerLesson};${s.conductedCount};${s.expiredCount};${s.pendingCount};${s.totalEarned}`
    );
  });

  rows.push(`"ИТОГО ПО ВСЕМ ПРЕПОДАВАТЕЛЯМ";"";"";${totalLessons};"";"";${grandTotal}`);
  rows.push("");
  rows.push("");
  rows.push("ДЕТАЛИЗАЦИЯ НАЧИСЛЕНИЙ ПО ПРОВЕДЕННЫМ УРОКАМ");
  rows.push("ID урока;Дата;Время;Преподаватель;Группа;Кабинет;Тема;Статус;Начислено (₸)");

  summaries.forEach((s) => {
    s.lessons
      .filter((l) => l.status === "conducted")
      .forEach((l) => {
        const d = new Date(l.datetime);
        const dateStr = d.toLocaleDateString("ru-RU");
        const timeStr = d.toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" });
        rows.push(
          `"${l.id}";"${dateStr}";"${timeStr}";"${l.teacherName}";"${l.groupName}";"${l.classroomName}";"${l.topic || ""}";"Проведен";${l.accruedSalary}`
        );
      });
  });

  return bom + rows.join("\r\n");
}
