export interface StudentHomework {
  id: string;
  lessonId: string;
  courseTitle: string;
  teacherName: string;
  deadlineDate: string;
  topic: string;
  taskText: string;
  status: "not_submitted" | "under_review" | "graded";
  submittedAt?: string;
  submissionText?: string;
  fileName?: string;
  fileUrl?: string;
  score?: number; // 0-100 или 5-балльная
  teacherFeedback?: string;
}

export interface StudentDiaryLesson {
  id: string;
  date: string;
  courseTitle: string;
  teacherName: string;
  classroomName: string;
  topic: string;
  isPresent: boolean;
  scoreFoxes: number;
  grade?: string;
  teacherComment?: string;
}

export interface StudentProfileData {
  id: string;
  fullName: string;
  gradeLevel: number;
  avatarInitials: string;
  paymentStatus: "paid" | "due_soon" | "debt";
  nextPaymentDate: string;
  foxesBalance: number;
  foxesHeld: number; // В холде под pending заказы
  attendanceRate: number; // 94%
  scheduleToday: {
    time: string;
    course: string;
    classroom: string;
    teacher: string;
  }[];
  homeworks: StudentHomework[];
  diary: StudentDiaryLesson[];
}

export const INITIAL_STUDENT_DATA: StudentProfileData = {
  id: "s-1",
  fullName: "Михаил Воронов",
  gradeLevel: 5,
  avatarInitials: "МВ",
  paymentStatus: "paid",
  nextPaymentDate: "10 ноября 2026",
  foxesBalance: 125,
  foxesHeld: 40, // 40 FX заморожены под заказ блокнота
  attendanceRate: 96,
  scheduleToday: [
    {
      time: "15:00 - 16:00",
      course: "Олимпиадная математика",
      classroom: "Кабинет 104",
      teacher: "Анна Сергеевна Соколова",
    },
    {
      time: "16:15 - 17:15",
      course: "Python и Робототехника",
      classroom: "Кабинет 202",
      teacher: "Дмитрий Алексеевич Морозов",
    },
  ],
  homeworks: [
    {
      id: "hw-1",
      lessonId: "les-101",
      courseTitle: "Олимпиадная математика",
      teacherName: "Анна Сергеевна",
      deadlineDate: "Завтра, 18:00",
      topic: "Эйлеровы пути и графы",
      taskText: "Задачи №14-16 из задачника. Доказать существование эйлерова цикла для графа.",
      status: "not_submitted",
    },
    {
      id: "hw-2",
      lessonId: "les-102",
      courseTitle: "Python и Робототехника",
      teacherName: "Дмитрий Алексеевич",
      deadlineDate: "28 октября, 20:00",
      topic: "Ультразвуковой дальномер",
      taskText: "Написать алгоритм остановки робота за 15 см до препятствия.",
      status: "under_review",
      submittedAt: "Вчера в 19:30",
      submissionText: "Реализовал через while distance > 15: robot.forward(). Код прикрепил.",
      fileName: "robot_stop.py",
    },
    {
      id: "hw-3",
      lessonId: "les-103",
      courseTitle: "Олимпиадная математика",
      teacherName: "Анна Сергеевна",
      deadlineDate: "24 октября",
      topic: "Принцип Дирихле",
      taskText: "Решить 4 олимпиадные задачи на принцип ящиков.",
      status: "graded",
      submittedAt: "24 октября в 14:10",
      submissionText: "Все 4 задачи решены в тетради.",
      fileName: "dirichlet_solutions.jpg",
      score: 100,
      teacherFeedback: "Блестящие доказательства! Начислено +20 Foxes FX за безупречную работу.",
    },
  ],
  diary: [
    {
      id: "d-1",
      date: "Вчера (25 октября)",
      courseTitle: "Олимпиадная математика",
      teacherName: "Анна Сергеевна",
      classroomName: "Кабинет 102",
      topic: "Принцип Дирихле и комбинаторика",
      isPresent: true,
      scoreFoxes: 20,
      teacherComment: "Великолепно решил задачу повышенной сложности у доски!",
    },
    {
      id: "d-2",
      date: "23 октября",
      courseTitle: "Python и Робототехника",
      teacherName: "Дмитрий Алексеевич",
      classroomName: "Кабинет 104",
      topic: "Калибровка моторов и сервоприводов",
      isPresent: true,
      scoreFoxes: 15,
      teacherComment: "Быстро собрал шасси и настроил дифференциальный привод.",
    },
    {
      id: "d-3",
      date: "21 октября",
      courseTitle: "Олимпиадная математика",
      teacherName: "Анна Сергеевна",
      classroomName: "Кабинет 102",
      topic: "Логические парадоксы и круги Эйлера",
      isPresent: true,
      scoreFoxes: 15,
      teacherComment: "Активно работал в паре, отличные рассуждения.",
    },
  ],
};

// Second child data for Parent Multi-Child demo
export const INITIAL_SECOND_CHILD: StudentProfileData = {
  id: "s-2",
  fullName: "Алиса Воронова",
  gradeLevel: 3,
  avatarInitials: "АВ",
  paymentStatus: "due_soon", // Желтый: скоро оплата
  nextPaymentDate: "29 октября 2026",
  foxesBalance: 85,
  foxesHeld: 0,
  attendanceRate: 100,
  scheduleToday: [
    {
      time: "14:00 - 15:00",
      course: "Ментальная арифметика и логика",
      classroom: "Кабинет 101",
      teacher: "Елена Викторовна Орлова",
    },
  ],
  homeworks: [
    {
      id: "hw-alisa-1",
      lessonId: "les-al-1",
      courseTitle: "Ментальная арифметика",
      teacherName: "Елена Викторовна",
      deadlineDate: "Завтра, 15:00",
      topic: "Счет на абакусе: формула +5",
      taskText: "Выполнить тренажер №3 в рабочей тетради (20 примеров).",
      status: "not_submitted",
    },
    {
      id: "hw-alisa-2",
      lessonId: "les-al-2",
      courseTitle: "Логика и шахматы",
      teacherName: "Константин Игоревич",
      deadlineDate: "23 октября",
      topic: "Мат ферзем и ладьей",
      taskText: "Поставить мат одинокому королю за 4 хода.",
      status: "graded",
      score: 95,
      teacherFeedback: "Отличное пространственное мышление! Молодец!",
    },
  ],
  diary: [
    {
      id: "d-al-1",
      date: "24 октября",
      courseTitle: "Ментальная арифметика",
      teacherName: "Елена Викторовна",
      classroomName: "Кабинет 101",
      topic: "Сложение двузначных чисел без перехода через десяток",
      isPresent: true,
      scoreFoxes: 15,
      teacherComment: "Прекрасная скорость устного счета!",
    },
  ],
};

export const INITIAL_STORE_PRODUCTS = [
  {
    id: "item-1",
    title: "Фирменный термостакан Fox",
    priceFoxes: 70,
    stockQuantity: 14,
    description: "Держит тепло 8 часов, гравировка лапки лисы",
  },
  {
    id: "item-2",
    title: "Худи 'Fox Programmer'",
    priceFoxes: 150,
    stockQuantity: 5,
    description: "Теплый хлопковый оверсайз худи с маскотом Фокси",
  },
  {
    id: "item-3",
    title: "Стикерпак 'Fox IT'",
    priceFoxes: 25,
    stockQuantity: 32,
    description: "3 листа влагостойких наклеек для ноутбука",
  },
  {
    id: "item-5",
    title: "Блокнот и ручка Fox",
    priceFoxes: 40,
    stockQuantity: 19,
    description: "Крафтовый блокнот в точку для конспектов и решений",
  },
];
