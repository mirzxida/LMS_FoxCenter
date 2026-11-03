export type PaymentStatus = "paid" | "due_soon" | "debt";
export type StudentStatus = "active" | "paused" | "graduated";
export type OrderStatus = "pending" | "completed" | "canceled";

export interface CuratorStudent {
  id: string;
  fullName: string;
  gradeLevel: number;
  contactStudent: string;
  studentLogin?: string;
  studentPassword?: string;
  parentName: string;
  contactParent: string;
  parentLogin?: string;
  parentPassword?: string;
  startDate: string;
  status: StudentStatus;
  paymentStatus: PaymentStatus; // Зеленый, Желтый, Красный
  foxesBalance: number;
  foxesHeld: number; // Замороженные под активные заказы монеты
}

export interface CuratorCourse {
  id: string;
  title: string;
  colorCode: string;
}

export interface CuratorGroup {
  id: string;
  name: string;
  gradeLevel: number;
  courseId?: string;
  courseTitle?: string;
  maxCapacity?: number;
  studentCount?: number;
  isActive?: boolean;
}

export interface CuratorGroupMember {
  id: string;
  groupId: string;
  studentId: string;
  courseId: string;
}

export interface CuratorStoreItem {
  id: string;
  title: string;
  description: string;
  imageUrl?: string;
  priceFoxes: number;
  stockQuantity: number;
  isActive: boolean;
}

export interface CuratorStoreOrder {
  id: string;
  studentId: string;
  studentName: string;
  studentGrade: number;
  itemId: string;
  itemTitle: string;
  priceFoxes: number;
  status: OrderStatus;
  createdAt: string;
  completedAt?: string;
  canceledAt?: string;
}

// ------------------------------------------------------------------------------
// INITIAL MOCK DATA
// ------------------------------------------------------------------------------

export const INITIAL_CURATOR_COURSES: CuratorCourse[] = [
  { id: "c-math", title: "Олимпиадная математика", colorCode: "#7C3AED" },
  { id: "c-robo", title: "Python и Робототехника", colorCode: "#F97316" },
  { id: "c-eng", title: "Английский язык", colorCode: "#2563EB" },
  { id: "c-chess", title: "Шахматы и логика", colorCode: "#059669" },
];

export const INITIAL_CURATOR_STUDENTS: CuratorStudent[] = [
  // 5 класс
  {
    id: "s-1",
    fullName: "Михаил Воронов",
    gradeLevel: 5,
    contactStudent: "+7 (999) 101-11-22",
    parentName: "Ольга Воронова",
    contactParent: "+7 (999) 101-11-23",
    startDate: "2026-09-01",
    status: "active",
    paymentStatus: "paid", // Зеленый
    foxesBalance: 125,
    foxesHeld: 40,
  },
  {
    id: "s-2",
    fullName: "Алиса Романова",
    gradeLevel: 5,
    contactStudent: "+7 (999) 102-22-33",
    parentName: "Игорь Романов",
    contactParent: "+7 (999) 102-22-34",
    startDate: "2026-09-01",
    status: "active",
    paymentStatus: "due_soon", // Желтый
    foxesBalance: 90,
    foxesHeld: 0,
  },
  {
    id: "s-3",
    fullName: "Артем Смирнов",
    gradeLevel: 5,
    contactStudent: "+7 (999) 103-33-44",
    parentName: "Елена Смирнова",
    contactParent: "+7 (999) 103-33-45",
    startDate: "2026-09-05",
    status: "active",
    paymentStatus: "debt", // Красный (Долг)
    foxesBalance: 45,
    foxesHeld: 0,
  },
  {
    id: "s-4",
    fullName: "Ева Кузнецова",
    gradeLevel: 5,
    contactStudent: "+7 (999) 104-44-55",
    parentName: "Анна Кузнецова",
    contactParent: "+7 (999) 104-44-56",
    startDate: "2026-09-10",
    status: "active",
    paymentStatus: "paid",
    foxesBalance: 180,
    foxesHeld: 70,
  },
  {
    id: "s-5",
    fullName: "Даниил Попов",
    gradeLevel: 5,
    contactStudent: "+7 (999) 105-55-66",
    parentName: "Сергей Попов",
    contactParent: "+7 (999) 105-55-67",
    startDate: "2026-09-15",
    status: "active",
    paymentStatus: "paid",
    foxesBalance: 60,
    foxesHeld: 0,
  },
  {
    id: "s-6",
    fullName: "Варвара Белова",
    gradeLevel: 5,
    contactStudent: "+7 (999) 106-66-77",
    parentName: "Мария Белова",
    contactParent: "+7 (999) 106-66-78",
    startDate: "2026-10-01",
    status: "active",
    paymentStatus: "due_soon",
    foxesBalance: 30,
    foxesHeld: 0,
  },
  {
    id: "s-7",
    fullName: "Тимофей Ильин",
    gradeLevel: 5,
    contactStudent: "+7 (999) 107-77-88",
    parentName: "Павел Ильин",
    contactParent: "+7 (999) 107-77-89",
    startDate: "2026-10-05",
    status: "active",
    paymentStatus: "paid",
    foxesBalance: 15,
    foxesHeld: 0,
  },

  // 6 класс
  {
    id: "s-10",
    fullName: "Иван Дмитриев",
    gradeLevel: 6,
    contactStudent: "+7 (999) 201-11-22",
    parentName: "Наталья Дмитриева",
    contactParent: "+7 (999) 201-11-23",
    startDate: "2026-09-01",
    status: "active",
    paymentStatus: "paid",
    foxesBalance: 210,
    foxesHeld: 0,
  },
  {
    id: "s-11",
    fullName: "София Лебедева",
    gradeLevel: 6,
    contactStudent: "+7 (999) 202-22-33",
    parentName: "Виктор Лебедев",
    contactParent: "+7 (999) 202-22-34",
    startDate: "2026-09-01",
    status: "active",
    paymentStatus: "debt", // Красный (Долг)
    foxesBalance: 85,
    foxesHeld: 0,
  },
  {
    id: "s-12",
    fullName: "Максим Орлов",
    gradeLevel: 6,
    contactStudent: "+7 (999) 203-33-44",
    parentName: "Дарья Орлова",
    contactParent: "+7 (999) 203-33-45",
    startDate: "2026-09-12",
    status: "active",
    paymentStatus: "paid",
    foxesBalance: 110,
    foxesHeld: 0,
  },
  {
    id: "s-13",
    fullName: "Ксения Макарова",
    gradeLevel: 6,
    contactStudent: "+7 (999) 204-44-55",
    parentName: "Юлия Макарова",
    contactParent: "+7 (999) 204-44-56",
    startDate: "2026-09-15",
    status: "active",
    paymentStatus: "due_soon",
    foxesBalance: 75,
    foxesHeld: 0,
  },

  // 7 класс
  {
    id: "s-20",
    fullName: "Кирилл Васильев",
    gradeLevel: 7,
    contactStudent: "+7 (999) 301-11-22",
    parentName: "Олег Васильев",
    contactParent: "+7 (999) 301-11-23",
    startDate: "2026-09-01",
    status: "active",
    paymentStatus: "paid",
    foxesBalance: 320,
    foxesHeld: 50,
  },
  {
    id: "s-21",
    fullName: "Полина Зайцева",
    gradeLevel: 7,
    contactStudent: "+7 (999) 302-22-33",
    parentName: "Вера Зайцева",
    contactParent: "+7 (999) 302-22-34",
    startDate: "2026-09-01",
    status: "active",
    paymentStatus: "paid",
    foxesBalance: 140,
    foxesHeld: 0,
  },
];

export const INITIAL_CURATOR_GROUPS: CuratorGroup[] = [
  {
    id: "grp-5a-math",
    name: "5-А Математика (Продвинутый)",
    gradeLevel: 5,
    courseId: "c-math",
    courseTitle: "Олимпиадная математика",
    maxCapacity: 12,
  },
  {
    id: "grp-5b-math",
    name: "5-Б Математика (Базовый)",
    gradeLevel: 5,
    courseId: "c-math",
    courseTitle: "Олимпиадная математика",
    maxCapacity: 10,
  },
  {
    id: "grp-6a-robo",
    name: "6-А Робототехника и Python",
    gradeLevel: 6,
    courseId: "c-robo",
    courseTitle: "Python и Робототехника",
    maxCapacity: 10,
  },
  {
    id: "grp-7a-robo",
    name: "7-А Python Разработка",
    gradeLevel: 7,
    courseId: "c-robo",
    courseTitle: "Python и Робототехника",
    maxCapacity: 8,
  },
];

export const INITIAL_GROUP_MEMBERS: CuratorGroupMember[] = [
  // В группе 5-А Математика
  { id: "gm-1", groupId: "grp-5a-math", studentId: "s-1", courseId: "c-math" },
  { id: "gm-2", groupId: "grp-5a-math", studentId: "s-2", courseId: "c-math" },
  { id: "gm-3", groupId: "grp-5a-math", studentId: "s-3", courseId: "c-math" },
  // В группе 5-Б Математика (не могут быть в 5-А по математике!)
  { id: "gm-4", groupId: "grp-5b-math", studentId: "s-4", courseId: "c-math" },
  { id: "gm-5", groupId: "grp-5b-math", studentId: "s-5", courseId: "c-math" },
  // В группе 6-А Робототехника
  { id: "gm-6", groupId: "grp-6a-robo", studentId: "s-10", courseId: "c-robo" },
  { id: "gm-7", groupId: "grp-6a-robo", studentId: "s-11", courseId: "c-robo" },
];

export const INITIAL_STORE_ITEMS: CuratorStoreItem[] = [
  {
    id: "item-1",
    title: "Фирменный термостакан Fox Center",
    description: "Металлическая термокружка с гравировкой лисьей лапки, держит тепло 8 часов.",
    priceFoxes: 70,
    stockQuantity: 14,
    isActive: true,
  },
  {
    id: "item-2",
    title: "Худи с капюшоном 'Fox Programmer'",
    description: "Уютный хлопковый оверсайз худи с маскотом Фокси.",
    priceFoxes: 150,
    stockQuantity: 5,
    isActive: true,
  },
  {
    id: "item-3",
    title: "Набор стикерпаков 'Fox IT & Logic'",
    description: "3 листа влагостойких виниловых наклеек на ноутбук.",
    priceFoxes: 25,
    stockQuantity: 32,
    isActive: true,
  },
  {
    id: "item-4",
    title: "Механическая мини-клавиатура с подсветкой",
    description: "Геймерская механическая клавиатура на синих свитчах.",
    priceFoxes: 300,
    stockQuantity: 2,
    isActive: true,
  },
  {
    id: "item-5",
    title: "Брендированный блокнот и ручка Fox",
    description: "Крафтовый блокнот в точку с мягкой обложкой.",
    priceFoxes: 40,
    stockQuantity: 19,
    isActive: true,
  },
];

export const INITIAL_STORE_ORDERS: CuratorStoreOrder[] = [
  {
    id: "ord-101",
    studentId: "s-1",
    studentName: "Михаил Воронов",
    studentGrade: 5,
    itemId: "item-5",
    itemTitle: "Брендированный блокнот и ручка Fox",
    priceFoxes: 40,
    status: "pending", // Ожидает выдачи (монеты заморожены)
    createdAt: new Date(Date.now() - 1000 * 60 * 45).toISOString(), // 45 мин назад
  },
  {
    id: "ord-102",
    studentId: "s-4",
    studentName: "Ева Кузнецова",
    studentGrade: 5,
    itemId: "item-1",
    itemTitle: "Фирменный термостакан Fox Center",
    priceFoxes: 70,
    status: "pending", // Ожидает выдачи (монеты заморожены)
    createdAt: new Date(Date.now() - 1000 * 60 * 120).toISOString(), // 2 часа назад
  },
  {
    id: "ord-103",
    studentId: "s-20",
    studentName: "Кирилл Васильев",
    studentGrade: 7,
    itemId: "item-3",
    itemTitle: "Набор стикерпаков 'Fox IT & Logic'",
    priceFoxes: 25,
    status: "pending",
    createdAt: new Date(Date.now() - 1000 * 60 * 240).toISOString(), // 4 часа назад
  },
  {
    id: "ord-104",
    studentId: "s-10",
    studentName: "Иван Дмитриев",
    studentGrade: 6,
    itemId: "item-2",
    itemTitle: "Худи с капюшоном 'Fox Programmer'",
    priceFoxes: 150,
    status: "completed",
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
    completedAt: new Date(Date.now() - 1000 * 60 * 60 * 20).toISOString(),
  },
];

// ------------------------------------------------------------------------------
// DUAL-LISTBOX FILTER LOGIC (ЖЕСТКОЕ ОГРАНИЧЕНИЕ)
// ------------------------------------------------------------------------------

/**
 * Вычисляет доступных студентов для зачисления в выбранную группу:
 * 1. Совпадение grade_level (студент того же класса, что и группа).
 * 2. Статус студента = 'active'.
 * 3. Студент НЕ состоит в текущей группе.
 * 4. Студент НЕ состоит ни в одной ДРУГОЙ группе по этому же курсу (UNIQUE per course)!
 */
export function getEligibleStudentsForGroup(
  allStudents: CuratorStudent[],
  groupMembers: CuratorGroupMember[],
  targetGroup: CuratorGroup
): CuratorStudent[] {
  // Находим всех студентов, уже состоящих в группе (или группе этого курса)
  const enrolledStudentIds = new Set(
    groupMembers
      .filter((gm) =>
        targetGroup.courseId ? gm.courseId === targetGroup.courseId : true
      )
      .map((gm) => gm.studentId)
  );

  return allStudents.filter((student) => {
    // 1. Совпадение класса
    if (student.gradeLevel !== targetGroup.gradeLevel) return false;
    // 2. Активный статус
    if (student.status !== "active") return false;
    // 3. Отсутствие в распределенных группах
    if (enrolledStudentIds.has(student.id)) return false;

    return true;
  });
}

/**
 * Получает текущих членов выбранной группы
 */
export function getGroupCurrentMembers(
  allStudents: CuratorStudent[],
  groupMembers: CuratorGroupMember[],
  targetGroupId: string
): CuratorStudent[] {
  const memberStudentIds = new Set(
    groupMembers.filter((gm) => gm.groupId === targetGroupId).map((gm) => gm.studentId)
  );

  return allStudents.filter((s) => memberStudentIds.has(s.id));
}
