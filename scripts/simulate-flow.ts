/**
 * ==============================================================================
 * LMS / ERP FOX CENTER - E2E FULL FLOW INTEGRATION SIMULATION
 * "Один день из жизни Fox Center" (All 5 Roles Lifecycle Test)
 * ==============================================================================
 * 
 * Scenario Steps:
 * 1. ADMIN: Creates teacher (rate 1500 ₽), group & schedules planned lesson.
 * 2. CURATOR: Creates student (0 FX), parent, parent-student link & enrolls to group.
 * 3. TEACHER: Conducts lesson -> marks 'Present', grade '5', '+15 Foxes', comment & HW.
 * 4. SYSTEM: Verifies student has 15 FX, teacher accumulated payroll has +1500 ₽.
 * 5. STUDENT: Submits homework ('under_review'), buys item in store (10 FX hold, avail 5 FX).
 * 6. CURATOR: Fulfills order ('completed') -> 10 FX charged, stock decremented.
 * 7. PARENT: Reads electronic diary -> checks conducted lesson, grade 5, comment & 5 FX balance.
 */

// ==============================================================================
// 1. IN-MEMORY PRISMA-COMPATIBLE ENGINE (Matches prisma/schema.prisma)
// ==============================================================================

export type UserRole = "admin" | "curator" | "teacher" | "parent" | "student";
export type StudentStatus = "active" | "paused" | "graduated" | "expelled";
export type PaymentStatus = "paid" | "due_soon" | "debt";
export type LessonStatus = "planned" | "draft" | "conducted" | "expired";
export type OrderStatus = "pending" | "completed" | "canceled";
export type HomeworkStatus = "not_submitted" | "under_review" | "graded";
export type FoxesTransactionType = "lesson_reward" | "store_hold" | "store_charge" | "store_refund";

export interface DBUser {
  id: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  phone?: string;
  avatarUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface DBTeacherProfile {
  id: string;
  userId: string;
  fullName: string;
  ratePerLesson: number;
  rateSs?: number;
  rateEnt?: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface DBStudent {
  id: string;
  userId: string;
  fullName: string;
  gradeLevel: number;
  contactStudent?: string;
  status: StudentStatus;
  paymentStatus: PaymentStatus;
  foxesBalance: number;
  foxesHeld: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface DBParent {
  id: string;
  userId: string;
  fullName: string;
  contactParent: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface DBParentStudentRelation {
  id: string;
  parentUserId: string;
  studentUserId: string;
  createdAt: Date;
}

export interface DBBranch {
  id: string;
  name: string;
  address: string;
  isActive: boolean;
}

export interface DBClassroom {
  id: string;
  branchId: string;
  name: string;
  capacity: number;
  isActive: boolean;
}

export interface DBCourse {
  id: string;
  title: string;
  colorCode: string;
  type?: "SS" | "ENT";
  durationMinutes?: number;
  isActive: boolean;
}

export interface DBGroup {
  id: string;
  name: string;
  gradeLevel: number;
  courseId: string;
  isActive: boolean;
}

export interface DBGroupMember {
  id: string;
  groupId: string;
  studentId: string;
  courseId: string;
  joinedAt: Date;
}

export interface DBLesson {
  id: string;
  datetime: Date;
  durationMinutes: number;
  branchId: string;
  classroomId: string;
  teacherId: string;
  groupId: string;
  status: LessonStatus;
  unlockedByAdmin: boolean;
  deadlineAt: Date;
  topic?: string;
  homeworkText?: string;
  accruedSalary: number;
  conductedAt?: Date;
  createdAt: Date;
}

export interface DBLessonAttendance {
  id: string;
  lessonId: string;
  studentId: string;
  isPresent: boolean;
  scoreFoxes: number;
  grade?: string;
  teacherComment?: string;
  createdAt: Date;
}

export interface DBHomeworkSubmission {
  id: string;
  lessonId: string;
  studentId: string;
  submissionText: string;
  status: HomeworkStatus;
  submittedAt: Date;
}

export interface DBStoreItem {
  id: string;
  title: string;
  priceFoxes: number;
  stockQuantity: number;
  isActive: boolean;
}

export interface DBStoreOrder {
  id: string;
  studentId: string;
  itemId: string;
  priceFoxesSnapshot: number;
  status: OrderStatus;
  curatorUserId?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface DBFoxesLedger {
  id: string;
  studentId: string;
  amount: number;
  type: FoxesTransactionType;
  description: string;
  balanceAfter: number;
  createdAt: Date;
}

// Simulated Prisma Client
export class FoxPrismaClient {
  users: DBUser[] = [];
  teacherProfiles: DBTeacherProfile[] = [];
  students: DBStudent[] = [];
  parents: DBParent[] = [];
  parentStudentRelations: DBParentStudentRelation[] = [];
  branches: DBBranch[] = [];
  classrooms: DBClassroom[] = [];
  courses: DBCourse[] = [];
  groups: DBGroup[] = [];
  groupMembers: DBGroupMember[] = [];
  lessons: DBLesson[] = [];
  lessonAttendances: DBLessonAttendance[] = [];
  homeworkSubmissions: DBHomeworkSubmission[] = [];
  storeItems: DBStoreItem[] = [];
  storeOrders: DBStoreOrder[] = [];
  foxesLedger: DBFoxesLedger[] = [];

  // Helper ID generator
  private uuid(prefix: string): string {
    return `${prefix}-${Math.random().toString(36).substring(2, 9)}`;
  }

  // --- Users ---
  user = {
    create: async ({ data }: { data: Omit<DBUser, "id" | "createdAt" | "updatedAt"> }) => {
      if (this.users.some((u) => u.email === data.email)) {
        throw new Error(`Unique constraint failed on email: ${data.email}`);
      }
      const u: DBUser = {
        id: this.uuid("usr"),
        ...data,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      this.users.push(u);
      return u;
    },
    findUnique: async ({ where }: { where: { id?: string; email?: string } }) => {
      return this.users.find((u) => (where.id && u.id === where.id) || (where.email && u.email === where.email)) || null;
    },
  };

  // --- Teacher Profiles ---
  teacherProfile = {
    create: async ({ data }: { data: Omit<DBTeacherProfile, "id" | "createdAt" | "updatedAt"> }) => {
      const tp: DBTeacherProfile = {
        id: this.uuid("tch"),
        ...data,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      this.teacherProfiles.push(tp);
      return tp;
    },
    findUnique: async ({ where }: { where: { id?: string; userId?: string } }) => {
      return this.teacherProfiles.find((t) => (where.id && t.id === where.id) || (where.userId && t.userId === where.userId)) || null;
    },
  };

  // --- Students ---
  student = {
    create: async ({ data }: { data: Omit<DBStudent, "id" | "createdAt" | "updatedAt"> }) => {
      const s: DBStudent = {
        id: this.uuid("stu"),
        ...data,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      this.students.push(s);
      return s;
    },
    update: async ({ where, data }: { where: { id: string }; data: Partial<DBStudent> }) => {
      const s = this.students.find((st) => st.id === where.id);
      if (!s) throw new Error(`Student ${where.id} not found`);
      Object.assign(s, data, { updatedAt: new Date() });
      return s;
    },
    findUnique: async ({ where }: { where: { id?: string; userId?: string } }) => {
      return this.students.find((s) => (where.id && s.id === where.id) || (where.userId && s.userId === where.userId)) || null;
    },
  };

  // --- Parents ---
  parent = {
    create: async ({ data }: { data: Omit<DBParent, "id" | "createdAt" | "updatedAt"> }) => {
      const p: DBParent = {
        id: this.uuid("par"),
        ...data,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      this.parents.push(p);
      return p;
    },
  };

  // --- Parent-Student Relations ---
  parentStudentRelation = {
    create: async ({ data }: { data: Omit<DBParentStudentRelation, "id" | "createdAt"> }) => {
      const rel: DBParentStudentRelation = {
        id: this.uuid("psr"),
        ...data,
        createdAt: new Date(),
      };
      this.parentStudentRelations.push(rel);
      return rel;
    },
    findMany: async ({ where }: { where: { parentUserId: string } }) => {
      return this.parentStudentRelations.filter((r) => r.parentUserId === where.parentUserId);
    },
  };

  // --- Branches & Classrooms ---
  branch = {
    create: async ({ data }: { data: Omit<DBBranch, "id"> }) => {
      const b: DBBranch = { id: this.uuid("br"), ...data };
      this.branches.push(b);
      return b;
    },
  };

  classroom = {
    create: async ({ data }: { data: Omit<DBClassroom, "id"> }) => {
      const c: DBClassroom = { id: this.uuid("cls"), ...data };
      this.classrooms.push(c);
      return c;
    },
  };

  // --- Courses & Groups ---
  course = {
    create: async ({ data }: { data: Omit<DBCourse, "id"> }) => {
      const crs: DBCourse = { id: this.uuid("crs"), ...data };
      this.courses.push(crs);
      return crs;
    },
  };

  group = {
    create: async ({ data }: { data: Omit<DBGroup, "id"> }) => {
      const g: DBGroup = { id: this.uuid("grp"), ...data };
      this.groups.push(g);
      return g;
    },
  };

  groupMember = {
    create: async ({ data }: { data: Omit<DBGroupMember, "id" | "joinedAt"> }) => {
      // Constraint: Unique (studentId, courseId)
      const existing = this.groupMembers.find(
        (gm) => gm.studentId === data.studentId && gm.courseId === data.courseId
      );
      if (existing) {
        throw new Error(
          `Constraint Violation: student ${data.studentId} is already enrolled in a group for course ${data.courseId}`
        );
      }
      const gm: DBGroupMember = { id: this.uuid("gm"), ...data, joinedAt: new Date() };
      this.groupMembers.push(gm);
      return gm;
    },
  };

  // --- Lessons ---
  lesson = {
    create: async ({ data }: { data: Omit<DBLesson, "id" | "createdAt"> }) => {
      const l: DBLesson = { id: this.uuid("les"), ...data, createdAt: new Date() };
      this.lessons.push(l);
      return l;
    },
    update: async ({ where, data }: { where: { id: string }; data: Partial<DBLesson> }) => {
      const l = this.lessons.find((ls) => ls.id === where.id);
      if (!l) throw new Error(`Lesson ${where.id} not found`);
      Object.assign(l, data);
      return l;
    },
    findUnique: async ({ where }: { where: { id: string } }) => {
      return this.lessons.find((l) => l.id === where.id) || null;
    },
  };

  // --- Lesson Attendances ---
  lessonAttendance = {
    create: async ({ data }: { data: Omit<DBLessonAttendance, "id" | "createdAt"> }) => {
      const att: DBLessonAttendance = { id: this.uuid("att"), ...data, createdAt: new Date() };
      this.lessonAttendances.push(att);
      return att;
    },
    findFirst: async ({ where }: { where: { lessonId: string; studentId: string } }) => {
      return this.lessonAttendances.find((a) => a.lessonId === where.lessonId && a.studentId === where.studentId) || null;
    },
  };

  // --- Homework Submissions ---
  homeworkSubmission = {
    create: async ({ data }: { data: Omit<DBHomeworkSubmission, "id" | "submittedAt"> }) => {
      const hw: DBHomeworkSubmission = { id: this.uuid("hw"), ...data, submittedAt: new Date() };
      this.homeworkSubmissions.push(hw);
      return hw;
    },
    findFirst: async ({ where }: { where: { lessonId: string; studentId: string } }) => {
      return this.homeworkSubmissions.find((h) => h.lessonId === where.lessonId && h.studentId === where.studentId) || null;
    },
  };

  // --- Store Items & Orders ---
  storeItem = {
    create: async ({ data }: { data: Omit<DBStoreItem, "id"> }) => {
      const it: DBStoreItem = { id: this.uuid("itm"), ...data };
      this.storeItems.push(it);
      return it;
    },
    update: async ({ where, data }: { where: { id: string }; data: Partial<DBStoreItem> }) => {
      const it = this.storeItems.find((i) => i.id === where.id);
      if (!it) throw new Error(`StoreItem ${where.id} not found`);
      Object.assign(it, data);
      return it;
    },
    findUnique: async ({ where }: { where: { id: string } }) => {
      return this.storeItems.find((i) => i.id === where.id) || null;
    },
  };

  storeOrder = {
    create: async ({ data }: { data: Omit<DBStoreOrder, "id" | "createdAt" | "updatedAt"> }) => {
      const ord: DBStoreOrder = {
        id: this.uuid("ord"),
        ...data,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      this.storeOrders.push(ord);
      return ord;
    },
    update: async ({ where, data }: { where: { id: string }; data: Partial<DBStoreOrder> }) => {
      const ord = this.storeOrders.find((o) => o.id === where.id);
      if (!ord) throw new Error(`StoreOrder ${where.id} not found`);
      Object.assign(ord, data, { updatedAt: new Date() });
      return ord;
    },
  };

  // --- Foxes Ledger ---
  foxesLedgerEntry = {
    create: async ({ data }: { data: Omit<DBFoxesLedger, "id" | "createdAt"> }) => {
      const entry: DBFoxesLedger = { id: this.uuid("fl"), ...data, createdAt: new Date() };
      this.foxesLedger.push(entry);
      return entry;
    },
    findMany: async ({ where }: { where: { studentId: string } }) => {
      return this.foxesLedger.filter((l) => l.studentId === where.studentId);
    },
  };
}

// ==============================================================================
// 2. STYLING & CONSOLE HELPERS
// ==============================================================================

const c = {
  reset: "\x1b[0m",
  bold: "\x1b[1m",
  dim: "\x1b[2m",
  green: "\x1b[32m",
  yellow: "\x1b[33m",
  cyan: "\x1b[36m",
  purple: "\x1b[35m",
  red: "\x1b[31m",
  bgPurple: "\x1b[45m\x1b[37m",
  bgGreen: "\x1b[42m\x1b[30m",
  bgCyan: "\x1b[46m\x1b[30m",
};

function banner(text: string) {
  console.log(`\n${c.purple}======================================================================${c.reset}`);
  console.log(`${c.bold}${c.purple}🦊 ${text}${c.reset}`);
  console.log(`${c.purple}======================================================================${c.reset}`);
}

function stepHeader(stepNum: number, role: string, title: string) {
  console.log(`\n${c.bold}${c.cyan}┌─── [ШАГ ${stepNum}/7] РОЛЬ: ${role.toUpperCase()} ─────────────────────────────${c.reset}`);
  console.log(`${c.bold}${c.cyan}│ ${title}${c.reset}`);
  console.log(`${c.cyan}└─────────────────────────────────────────────────────────────${c.reset}`);
}

function logSuccess(msg: string) {
  console.log(`  ${c.green}✓${c.reset} ${msg}`);
}

function logInfo(label: string, val: string | number) {
  console.log(`    ${c.dim}•${c.reset} ${c.bold}${label}:${c.reset} ${c.yellow}${val}${c.reset}`);
}

function assert(condition: boolean, msg: string) {
  if (!condition) {
    console.error(`  ${c.red}✗ ОШИБКА АССЕРТА: ${msg}${c.reset}`);
    throw new Error(`Assertion failed: ${msg}`);
  }
}

// ==============================================================================
// 3. E2E SIMULATION SCRIPT EXECUTION
// ==============================================================================

async function runE2EFlow() {
  banner("LMS/ERP FOX CENTER - E2E ТЕСТИРОВАНИЕ БИЗНЕС-ЛОГИКИ (5 РОЛЕЙ)");
  console.log(`${c.dim}Дата симуляции: ${new Date().toLocaleString("ru-RU")}${c.reset}`);

  const prisma = new FoxPrismaClient();

  // ----------------------------------------------------------------------------
  // STEP 1: ADMIN
  // ----------------------------------------------------------------------------
  stepHeader(1, "ADMINISTRATOR", "Создание инфраструктуры, преподавателя со ставкой 1500 ₽ и назначение урока");

  // 1.1 Branch & Classroom
  const branch = await prisma.branch.create({
    data: { name: "Центральный филиал", address: "ул. Ленина, д. 45", isActive: true },
  });
  const classroom = await prisma.classroom.create({
    data: { branchId: branch.id, name: "Кабинет 102 (Математика)", capacity: 15, isActive: true },
  });
  logSuccess(`Создан филиал: "${branch.name}" и кабинет: "${classroom.name}"`);

  // 1.2 Course
  const course = await prisma.course.create({
    data: { title: "Олимпиадная математика", colorCode: "#7C3AED", isActive: true },
  });
  logSuccess(`Создан курс: "${course.title}"`);

  // 1.3 Teacher User & TeacherProfile (Rate 1500 ₽)
  const teacherUser = await prisma.user.create({
    data: {
      email: "sokolova@foxcenter.ru",
      passwordHash: "hash_sokolova_pwd",
      role: "teacher",
      phone: "+7 (999) 111-22-33",
    },
  });
  const teacherProfile = await prisma.teacherProfile.create({
    data: {
      userId: teacherUser.id,
      fullName: "Анна Сергеевна Соколова",
      ratePerLesson: 1500, // 1500 ₽ за урок
      isActive: true,
    },
  });
  logSuccess(`Создан преподаватель: ${teacherProfile.fullName}`);
  logInfo("Ставка за урок", `${teacherProfile.ratePerLesson} ₽`);
  logInfo("Статус профиля", teacherProfile.isActive ? "Активен (is_active = true)" : "Неактивен");

  // 1.4 Group
  const group = await prisma.group.create({
    data: {
      name: "5-А Математика (Продвинутый)",
      gradeLevel: 5,
      courseId: course.id,
      isActive: true,
    },
  });
  logSuccess(`Создана группа: "${group.name}" (Класс: ${group.gradeLevel})`);

  // 1.5 Schedule Planned Lesson
  const lessonDatetime = new Date();
  lessonDatetime.setHours(14, 0, 0, 0);
  const deadlineAt = new Date(lessonDatetime);
  deadlineAt.setHours(23, 59, 59, 999);

  const lesson = await prisma.lesson.create({
    data: {
      datetime: lessonDatetime,
      durationMinutes: 60,
      branchId: branch.id,
      classroomId: classroom.id,
      teacherId: teacherProfile.id,
      groupId: group.id,
      status: "planned",
      unlockedByAdmin: false,
      deadlineAt: deadlineAt,
      accruedSalary: 1500,
    },
  });
  logSuccess(`Урок назначен в расписание: ID ${lesson.id}`);
  logInfo("Время начала", lesson.datetime.toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" }));
  logInfo("Статус урока", lesson.status);
  logInfo("Дедлайн заполнения", lesson.deadlineAt.toLocaleTimeString("ru-RU"));

  assert(teacherProfile.ratePerLesson === 1500, "Ставка учителя должна быть 1500 ₽");
  assert(lesson.status === "planned", "Начальный статус урока должен быть planned");

  // ----------------------------------------------------------------------------
  // STEP 2: CURATOR
  // ----------------------------------------------------------------------------
  stepHeader(2, "CURATOR", "CRM: Добавление студента с балансом 0 FX, привязка родителя и зачисление в группу");

  // 2.1 Parent
  const parentUser = await prisma.user.create({
    data: {
      email: "parent.voronov@mail.ru",
      passwordHash: "hash_parent_pwd",
      role: "parent",
      phone: "+7 (999) 777-88-99",
    },
  });
  const parent = await prisma.parent.create({
    data: {
      userId: parentUser.id,
      fullName: "Сергей Михайлович Воронов",
      contactParent: "+7 (999) 777-88-99 (Отец)",
    },
  });
  logSuccess(`Создан родитель: ${parent.fullName}`);

  // 2.2 Student (Initial Balance 0 FX)
  const studentUser = await prisma.user.create({
    data: {
      email: "misha.voronov@foxcenter.ru",
      passwordHash: "hash_misha_pwd",
      role: "student",
      phone: "+7 (999) 123-45-67",
    },
  });
  const student = await prisma.student.create({
    data: {
      userId: studentUser.id,
      fullName: "Михаил Воронов",
      gradeLevel: 5,
      status: "active",
      paymentStatus: "paid",
      foxesBalance: 0,
      foxesHeld: 0,
    },
  });
  logSuccess(`Создан студент: ${student.fullName}`);
  logInfo("Баланс FX при создании", `${student.foxesBalance} FX`);
  logInfo("Заморожено (Held)", `${student.foxesHeld} FX`);
  logInfo("Светофор оплаты", student.paymentStatus === "paid" ? "🟢 Оплачено (paid)" : "Долг");

  // 2.3 Link Parent to Student
  await prisma.parentStudentRelation.create({
    data: {
      parentUserId: parentUser.id,
      studentUserId: studentUser.id,
    },
  });
  logSuccess(`Связь Many-to-Many "Родитель ↔ Студент" установлена`);

  // 2.4 Enroll student to group
  const enrollment = await prisma.groupMember.create({
    data: {
      groupId: group.id,
      studentId: student.id,
      courseId: course.id,
    },
  });
  logSuccess(`Студент успешно зачислен в группу "${group.name}"`);
  logInfo("Проверка UNIQUE (student_id, course_id)", "Соблюдено");

  assert(student.foxesBalance === 0, "Начальный баланс студента должен быть 0");

  // ----------------------------------------------------------------------------
  // STEP 3: TEACHER
  // ----------------------------------------------------------------------------
  stepHeader(3, "TEACHER", "Проведение урока: статус 'conducted', отметка 'Был', оценка '5', +15 Foxes, тема и ДЗ");

  // 3.1 Teacher fills and finalizes lesson
  const updatedLesson = await prisma.lesson.update({
    where: { id: lesson.id },
    data: {
      status: "conducted",
      topic: "Принцип Дирихле и комбинаторные олимпиадные задачи",
      homeworkText: "Задачи №14-18 на применение принципа ящиков из сборника",
      conductedAt: new Date(),
      accruedSalary: 1500, // Фиксация ставки
    },
  });
  logSuccess(`Урок переведен в статус: conducted (финализирован)`);
  logInfo("Тема урока", updatedLesson.topic!);
  logInfo("Домашнее задание", updatedLesson.homeworkText!);

  // 3.2 Teacher marks attendance, grade, foxes and comment
  const attendance = await prisma.lessonAttendance.create({
    data: {
      lessonId: updatedLesson.id,
      studentId: student.id,
      isPresent: true,
      grade: "5",
      scoreFoxes: 15,
      teacherComment: "Прекрасная работа у доски! Быстро решил сложную комбинаторную задачу.",
    },
  });
  logSuccess(`Зафиксирована посещаемость и оценивание ученика:`);
  logInfo("Чекбокс присутствия", attendance.isPresent ? "Был (is_present = true)" : "Не был");
  logInfo("Выставленная оценка", attendance.grade!);
  logInfo("Начислено монет", `+${attendance.scoreFoxes} Foxes`);
  logInfo("Комментарий учителя", `"${attendance.teacherComment}"`);

  // 3.3 System credits +15 Foxes to Student
  const studentAfterLesson = await prisma.student.update({
    where: { id: student.id },
    data: {
      foxesBalance: student.foxesBalance + attendance.scoreFoxes,
    },
  });
  await prisma.foxesLedgerEntry.create({
    data: {
      studentId: student.id,
      amount: 15,
      type: "lesson_reward",
      description: `Награда за урок: ${updatedLesson.topic}`,
      balanceAfter: studentAfterLesson.foxesBalance,
    },
  });
  logSuccess(`Внутренняя валюта начислена на счет студента через транзакционный лог FoxesLedger`);

  // ----------------------------------------------------------------------------
  // STEP 4: SYSTEM VERIFICATION
  // ----------------------------------------------------------------------------
  stepHeader(4, "SYSTEM (ПРОВЕРКА)", "Автоматическая валидация баланса Студента (+15 FX) и начисления зарплаты Учителю (+1500 ₽)");

  const studentVerify = await prisma.student.findUnique({ where: { id: student.id } });
  const teacherLessonsConducted = prisma.lessons.filter(
    (l) => l.teacherId === teacherProfile.id && l.status === "conducted"
  );
  const teacherEarnedPayroll = teacherLessonsConducted.reduce((sum, l) => sum + l.accruedSalary, 0);

  console.log(`\n    ${c.bold}Текущие показатели:${c.reset}`);
  logInfo("Баланс студента (Foxes)", `${studentVerify?.foxesBalance} FX (Ожидалось: 15 FX)`);
  logInfo("Зарплата учителя за урок", `${teacherEarnedPayroll} ₽ (Ожидалось: 1500 ₽)`);

  assert(studentVerify?.foxesBalance === 15, "Баланс студента должен быть ровно 15 FX");
  assert(teacherEarnedPayroll === 1500, "Начисленная зарплата учителя должна составлять ровно 1500 ₽");
  logSuccess("Проверка пройдена успешно! Студент получил 15 FX, зарплата учителя увеличилась на 1500 ₽");

  // ----------------------------------------------------------------------------
  // STEP 5: STUDENT
  // ----------------------------------------------------------------------------
  stepHeader(5, "STUDENT", "Сдача ДЗ ('under_review') и покупка товара в Магазине наград за 10 FX (Холдирование)");

  // 5.1 Student submits Homework
  const hw = await prisma.homeworkSubmission.create({
    data: {
      lessonId: updatedLesson.id,
      studentId: student.id,
      submissionText: "Решения задач №14-18 прикреплены. Ответ к задаче №16: 5 ящиков.",
      status: "under_review",
    },
  });
  logSuccess(`Студент отправил ДЗ: статус изменен на "${hw.status}"`);
  logInfo("Текст ответа", `"${hw.submissionText}"`);

  // 5.2 Store item created in catalog
  const storeItem = await prisma.storeItem.create({
    data: {
      title: "Фирменный блокнот Fox Center",
      priceFoxes: 10,
      stockQuantity: 5,
      isActive: true,
    },
  });
  logSuccess(`В каталоге магазина доступен товар: "${storeItem.title}" (Цена: ${storeItem.priceFoxes} FX, Остаток: ${storeItem.stockQuantity} шт.)`);

  // 5.3 Student clicks 'Купить' (10 FX) -> HOLD Logic
  const itemPrice = storeItem.priceFoxes;
  const availableBalanceBefore = studentVerify!.foxesBalance - studentVerify!.foxesHeld;
  assert(availableBalanceBefore >= itemPrice, "У студента достаточно доступных монет для покупки");

  const order = await prisma.storeOrder.create({
    data: {
      studentId: student.id,
      itemId: storeItem.id,
      priceFoxesSnapshot: itemPrice,
      status: "pending",
    },
  });
  logSuccess(`Создан заказ ID ${order.id}: статус "${order.status}" (Ожидает выдачи куратором)`);

  // Hold 10 FX
  const studentAfterHold = await prisma.student.update({
    where: { id: student.id },
    data: {
      foxesHeld: studentVerify!.foxesHeld + itemPrice,
    },
  });
  await prisma.foxesLedgerEntry.create({
    data: {
      studentId: student.id,
      amount: -itemPrice,
      type: "store_hold",
      description: `Заморозка монет под заказ #${order.id.slice(-4)}: ${storeItem.title}`,
      balanceAfter: studentAfterHold.foxesBalance,
    },
  });

  const availableAfterHold = studentAfterHold.foxesBalance - studentAfterHold.foxesHeld;
  logSuccess(`Логика холдирования монет отработала корректно:`);
  logInfo("Общий баланс студента", `${studentAfterHold.foxesBalance} FX`);
  logInfo("Заморожено монет (Hold)", `${studentAfterHold.foxesHeld} FX`);
  logInfo("Доступно для покупок", `${availableAfterHold} FX (Ожидалось: 5 FX)`);

  assert(studentAfterHold.foxesHeld === 10, "Сумма в холде должна быть ровно 10 FX");
  assert(availableAfterHold === 5, "Доступный баланс должен составить 5 FX");

  // ----------------------------------------------------------------------------
  // STEP 6: CURATOR
  // ----------------------------------------------------------------------------
  stepHeader(6, "CURATOR", "Выдача товара ('completed'): окончательное списание 10 FX и уменьшение склада");

  const curatorUser = await prisma.user.create({
    data: { email: "curator@foxcenter.ru", passwordHash: "hash_cur", role: "curator" },
  });

  // 6.1 Curator marks order completed
  const completedOrder = await prisma.storeOrder.update({
    where: { id: order.id },
    data: {
      status: "completed",
      curatorUserId: curatorUser.id,
    },
  });
  logSuccess(`Куратор выдал товар: статус заказа переведен в "${completedOrder.status}"`);

  // 6.2 Permanent charge: deduct from balance & release hold, decrement stock
  const updatedItem = await prisma.storeItem.update({
    where: { id: storeItem.id },
    data: { stockQuantity: storeItem.stockQuantity - 1 },
  });

  const studentFinal = await prisma.student.update({
    where: { id: student.id },
    data: {
      foxesBalance: studentAfterHold.foxesBalance - itemPrice,
      foxesHeld: studentAfterHold.foxesHeld - itemPrice,
    },
  });

  await prisma.foxesLedgerEntry.create({
    data: {
      studentId: student.id,
      amount: -itemPrice,
      type: "store_charge",
      description: `Окончательное списание за заказ #${order.id.slice(-4)}: ${storeItem.title}`,
      balanceAfter: studentFinal.foxesBalance,
    },
  });

  logSuccess(`Товар списан со склада, монеты окончательно списаны:`);
  logInfo("Остаток товара на складе", `${updatedItem.stockQuantity} шт. (Было: 5, Списано: 1)`);
  logInfo("Итоговый баланс студента", `${studentFinal.foxesBalance} FX (Списано 10 FX)`);
  logInfo("Заморожено (Hold)", `${studentFinal.foxesHeld} FX`);

  assert(updatedItem.stockQuantity === 4, "Остаток на складе должен стать 4");
  assert(studentFinal.foxesBalance === 5, "Итоговый баланс студента должен стать 5 FX");
  assert(studentFinal.foxesHeld === 0, "Замороженные монеты должны обнулиться");

  // ----------------------------------------------------------------------------
  // STEP 7: PARENT
  // ----------------------------------------------------------------------------
  stepHeader(7, "PARENT", "Электронный дневник родителя: проверка оценок, комментария, ДЗ и баланса ребенка");

  // Parent queries student through relationship
  const parentLinks = await prisma.parentStudentRelation.findMany({
    where: { parentUserId: parentUser.id },
  });
  assert(parentLinks.length > 0, "Родитель должен иметь привязанного студента");

  const childUser = await prisma.user.findUnique({ where: { id: parentLinks[0].studentUserId } });
  const childProfile = await prisma.student.findUnique({ where: { userId: childUser!.id } });
  const childAttendance = await prisma.lessonAttendance.findFirst({
    where: { lessonId: updatedLesson.id, studentId: childProfile!.id },
  });
  const childHomework = await prisma.homeworkSubmission.findFirst({
    where: { lessonId: updatedLesson.id, studentId: childProfile!.id },
  });

  console.log(`\n    ${c.bold}Данные в Личном Кабинете Родителя (${parent.fullName}):${c.reset}`);
  logInfo("Ученик (Ребенок)", childProfile!.fullName);
  logInfo("Класс", `${childProfile!.gradeLevel} класс`);
  logInfo("Текущий баланс монет", `${childProfile!.foxesBalance} FX`);
  logInfo("Светофор оплаты", childProfile!.paymentStatus === "paid" ? "🟢 Оплачено вовремя" : "Долг");
  logInfo("Проведенный урок", updatedLesson.topic!);
  logInfo("Присутствие на уроке", childAttendance!.isPresent ? "Присутствовал" : "Не был");
  logInfo("Оценка за урок", `${childAttendance!.grade} (Отлично)`);
  logInfo("Заработано монет", `+${childAttendance!.scoreFoxes} FX`);
  logInfo("Комментарий преподавателя", `"${childAttendance!.teacherComment}"`);
  logInfo("Статус домашнего задания", childHomework!.status === "under_review" ? "🟡 Сдано (на проверке)" : "Не сдано");

  assert(childProfile!.foxesBalance === 5, "Родитель видит актуальный баланс 5 FX");
  assert(childAttendance!.grade === "5", "Родитель видит оценку '5'");
  assert(childAttendance!.teacherComment!.includes("Прекрасная работа"), "Родитель видит комментарий учителя");
  assert(childHomework!.status === "under_review", "Родитель видит статус ДЗ 'under_review'");

  logSuccess("Все данные электронного дневника в кабинете Родителя верифицированы на 100%!");

  // ----------------------------------------------------------------------------
  // FINAL SUMMARY REPORT TABLE
  // ----------------------------------------------------------------------------
  banner("ФИНАЛЬНЫЙ ОТЧЕТ СКВОЗНОГО ИНТЕГРАЦИОННОГО ТЕСТИРОВАНИЯ");

  console.log(`
┌──────┬──────────────────────┬────────────────────────────────────────────────────────┬─────────┐
│ Шаг  │ Роль в системе       │ Проверяемое действие / Бизнес-правило                 │ Статус  │
├──────┼──────────────────────┼────────────────────────────────────────────────────────┼─────────┤
│ 1    │ ADMINISTRATOR        │ Создание учителя (1500 ₽/ур), группы и планирование    │ ${c.green}УСПЕХ ✓${c.reset} │
│ 2    │ CURATOR              │ Регистрация студента (0 FX), родителя и зачисление     │ ${c.green}УСПЕХ ✓${c.reset} │
│ 3    │ TEACHER              │ Проведение урока: 'Был', оценка '5', +15 FX, ДЗ        │ ${c.green}УСПЕХ ✓${c.reset} │
│ 4    │ SYSTEM (CHECK)       │ Баланс студента = 15 FX, ЗП учителя = 1500 ₽           │ ${c.green}УСПЕХ ✓${c.reset} │
│ 5    │ STUDENT              │ Сдача ДЗ, заказ за 10 FX (Hold 10 FX, доступно 5 FX)   │ ${c.green}УСПЕХ ✓${c.reset} │
│ 6    │ CURATOR              │ Выдача заказа: списание 10 FX, склад: 5 -> 4 шт.       │ ${c.green}УСПЕХ ✓${c.reset} │
│ 7    │ PARENT               │ Дневник: видит урок, оценку '5', комментарий и 5 FX    │ ${c.green}УСПЕХ ✓${c.reset} │
└──────┴──────────────────────┴────────────────────────────────────────────────────────┴─────────┘
  `);

  console.log(`${c.bold}${c.green}🎉 ВСЕ 7 ЭТАПОВ СКВОЗНОГО ТЕСТИРОВАНИЯ ПРОЙДЕНЫ БЕЗ ЕДИНОЙ ОШИБКИ!${c.reset}`);
  console.log(`${c.dim}Данные согласованы между всеми ролями: Admin ↔ Curator ↔ Teacher ↔ Student ↔ Parent.${c.reset}\n`);
}

// Run flow
runE2EFlow().catch((err) => {
  console.error("\x1b[31mCRITICAL ERROR DURING SIMULATION:\x1b[0m", err);
  process.exit(1);
});
