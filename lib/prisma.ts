import fs from "fs";
import path from "path";

export type UserRole = "admin" | "curator" | "teacher" | "parent" | "student";
export type StudentStatus = "active" | "paused" | "graduated" | "expelled";
export type PaymentStatus = "paid" | "due_soon" | "debt";
export type LessonStatus = "planned" | "draft" | "conducted" | "expired";
export type OrderStatus = "pending" | "completed" | "canceled";
export type HomeworkStatus = "not_submitted" | "under_review" | "graded";
export type FoxesTransactionType = "lesson_reward" | "store_hold" | "store_charge" | "store_refund";

export interface DBUser {
  id: string;
  login?: string;
  email: string;
  passwordHash: string;
  name: string;
  role: UserRole;
  isSuperAdmin?: boolean;
  phone?: string;
  avatarUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export type CourseType = "SS" | "ENT";

export interface DBTeacherProfile {
  id: string;
  userId: string;
  fullName: string;
  login?: string;
  password?: string;
  phone?: string;
  iin?: string; // ИИН (12 символов)
  address?: string; // Адрес проживания
  education?: string; // Вуз, специальность, степень
  experienceYears?: number; // Общий стаж работы (лет)
  specializationTags?: string; // Специализация / предметы
  hireDate?: string; // Дата приема на работу
  internalNotes?: string; // Внутренние заметки для админов
  rateSs?: number; // Ставка за СС (₸ / 60 мин)
  rateEnt?: number; // Ставка за ЕНТ (₸ / 45 мин)
  ratePerLesson?: number; // Fallback ставка
  isActive: boolean;
  subject: string;
  createdAt: string;
  updatedAt: string;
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
  createdAt: string;
  updatedAt: string;
}

export interface DBParent {
  id: string;
  userId: string;
  fullName: string;
  contactParent: string;
  createdAt: string;
  updatedAt: string;
}

export interface DBParentStudentRelation {
  id: string;
  parentUserId: string;
  studentUserId: string;
  relationshipType?: string;
  createdAt: string;
}

export interface DBBranch {
  id: string;
  name: string;
  shortName: string;
  address: string;
  phone: string;
  colorBadge: string;
  isActive: boolean;
}

export interface DBClassroom {
  id: string;
  branchId: string;
  branchName: string;
  name: string;
  capacity: number;
  equipment: string;
  isActive: boolean;
}

export interface DBCourse {
  id: string;
  title: string;
  category: string;
  colorCode: string;
  type: CourseType;
  durationMinutes: number;
  isActive: boolean;
}

export interface DBGroup {
  id: string;
  name: string;
  gradeLevel: number;
  courseId?: string;
  courseTitle?: string;
  branchId?: string;
  studentCount: number;
  maxCapacity?: number;
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface DBGroupMember {
  id: string;
  groupId: string;
  studentId: string;
  courseId: string;
  joinedAt: string;
}

export interface DBLesson {
  id: string;
  datetime: string;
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
  status: LessonStatus;
  unlockedByAdmin: boolean;
  unlockExpiresAt?: string;
  deadlineAt: string;
  topic?: string;
  homeworkText?: string;
  accruedSalary: number;
  ratePerLessonSnapshot: number;
  ignoreConflict: boolean;
  conductedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface DBLessonAttendance {
  id: string;
  lessonId: string;
  studentId: string;
  studentName: string;
  isPresent: boolean;
  scoreFoxes: number;
  grade?: string;
  teacherComment?: string;
  createdAt: string;
}

export interface DBHomeworkSubmission {
  id: string;
  lessonId: string;
  studentId: string;
  studentName?: string;
  submissionText?: string;
  fileUrl?: string | null;
  fileName?: string | null;
  status: HomeworkStatus;
  submittedAt: string;
  score?: number | null;
  teacherFeedback?: string | null;
  gradedAt?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface DBStoreItem {
  id: string;
  title: string;
  priceFoxes: number;
  stockQuantity: number;
  category: string;
  isActive: boolean;
}

export interface DBStoreOrder {
  id: string;
  studentId: string;
  studentName: string;
  itemId: string;
  itemTitle: string;
  priceFoxesSnapshot: number;
  status: OrderStatus;
  curatorUserId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface DBFoxesLedger {
  id: string;
  studentId: string;
  amount: number;
  type: FoxesTransactionType;
  description: string;
  balanceAfter: number;
  createdAt: string;
}

export interface FoxDBSchema {
  users: DBUser[];
  teacherProfiles: DBTeacherProfile[];
  students: DBStudent[];
  parents: DBParent[];
  parentStudentRelations: DBParentStudentRelation[];
  branches: DBBranch[];
  classrooms: DBClassroom[];
  courses: DBCourse[];
  groups: DBGroup[];
  groupMembers: DBGroupMember[];
  lessons: DBLesson[];
  lessonAttendances: DBLessonAttendance[];
  homeworkSubmissions: DBHomeworkSubmission[];
  storeItems: DBStoreItem[];
  storeOrders: DBStoreOrder[];
  foxesLedger: DBFoxesLedger[];
}

const DB_FILE_PATH = path.join(process.cwd(), "database", "fox_center_db.json");

// Helper to generate seed data if database file doesn't exist
function generateSeedDatabase(): FoxDBSchema {
  const now = new Date();

  const users: DBUser[] = [
    {
      id: "usr-admin",
      login: "admin",
      email: "admin@foxcenter.ru",
      passwordHash: "admin123",
      name: "Администратор Центра",
      role: "admin",
      phone: "+7 (495) 777-00-01",
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
    },
    {
      id: "usr-curator",
      login: "curator",
      email: "curator@foxcenter.ru",
      passwordHash: "curator123",
      name: "Мария Викторовна (Куратор)",
      role: "curator",
      phone: "+7 (495) 777-00-02",
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
    },
    {
      id: "usr-teacher-1",
      login: "sokolova",
      email: "teacher@foxcenter.ru",
      passwordHash: "teacher123",
      name: "Анна Сергеевна Соколова",
      role: "teacher",
      phone: "+7 (999) 111-22-33",
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
    },
    {
      id: "usr-student-1",
      login: "student",
      email: "student@foxcenter.ru",
      passwordHash: "student123",
      name: "Михаил Воронов",
      role: "student",
      phone: "+7 (999) 123-45-67",
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
    },
    {
      id: "usr-parent-1",
      login: "parent",
      email: "parent@foxcenter.ru",
      passwordHash: "parent123",
      name: "Сергей Михайлович Воронов",
      role: "parent",
      phone: "+7 (999) 777-88-99",
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
    },
  ];

  const teacherProfiles: DBTeacherProfile[] = [
    {
      id: "t-1",
      userId: "usr-teacher-1",
      fullName: "Анна Сергеевна Соколова",
      login: "sokolova",
      password: "teacher123",
      phone: "+7 (999) 111-22-33",
      iin: "940512450123",
      address: "г. Астана, ул. Достык, д. 18, кв. 42",
      education: "КазНУ им. аль-Фараби, Мехмат, Магистр математики",
      experienceYears: 8,
      specializationTags: "Олимпиадная математика, ЕНТ, Высшая алгебра",
      hireDate: "2024-08-15",
      internalNotes: "Старший методист. Готовит призеров республиканских олимпиад.",
      rateSs: 1800,
      rateEnt: 2200,
      ratePerLesson: 1800,
      isActive: true,
      subject: "Олимпиадная математика",
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
    },
  ];

  const branches: DBBranch[] = [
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

  const classrooms: DBClassroom[] = [
    {
      id: "c-turk-101",
      branchId: "br-turkestan",
      branchName: "Туркестан",
      name: "Кабинет 101 (Лекторий)",
      capacity: 20,
      equipment: "Проектор, Маркерная доска",
      isActive: true,
    },
    {
      id: "c-turk-102",
      branchId: "br-turkestan",
      branchName: "Туркестан",
      name: "Кабинет 102 (Математика)",
      capacity: 15,
      equipment: "Интерактивная панель",
      isActive: true,
    },
    {
      id: "c-bm-201",
      branchId: "br-bm",
      branchName: "БМ",
      name: "Кабинет 201 (Робототехника)",
      capacity: 12,
      equipment: "ПК, Наборы робототехники",
      isActive: true,
    },
    {
      id: "c-bm-202",
      branchId: "br-bm",
      branchName: "БМ",
      name: "Кабинет 202 (Лаборатория)",
      capacity: 16,
      equipment: "Компьютерный класс, VR",
      isActive: true,
    },
    {
      id: "c-zhag-301",
      branchId: "br-zhagalau",
      branchName: "Жагалау",
      name: "Кабинет 301 (Старший зал)",
      capacity: 18,
      equipment: "Наушники с микрофонами",
      isActive: true,
    },
    {
      id: "c-zhag-302",
      branchId: "br-zhagalau",
      branchName: "Жагалау",
      name: "Кабинет 302 (Шахматный клуб)",
      capacity: 14,
      equipment: "Шахматные часы, Демо-доска",
      isActive: true,
    },
  ];

  const courses: DBCourse[] = [
    {
      id: "crs-math",
      title: "Олимпиадная математика",
      category: "Точные науки",
      colorCode: "#7C3AED",
      type: "SS",
      durationMinutes: 60,
      isActive: true,
    },
    {
      id: "crs-robotics",
      title: "Python и Робототехника",
      category: "IT и программирование",
      colorCode: "#F97316",
      type: "SS",
      durationMinutes: 60,
      isActive: true,
    },
    {
      id: "crs-ent-math",
      title: "Математика ЕНТ",
      category: "ЕНТ подготовка",
      colorCode: "#2563EB",
      type: "ENT",
      durationMinutes: 45,
      isActive: true,
    },
    {
      id: "crs-english",
      title: "Английский язык",
      category: "Иностранные языки",
      colorCode: "#0D9488",
      type: "SS",
      durationMinutes: 60,
      isActive: true,
    },
  ];

  const storeItems: DBStoreItem[] = [
    {
      id: "itm-1",
      title: "Фирменный блокнот Fox Center",
      priceFoxes: 10,
      stockQuantity: 15,
      category: "Канцелярия",
      isActive: true,
    },
    {
      id: "itm-2",
      title: "Плюшевый маскот Лисёнок",
      priceFoxes: 50,
      stockQuantity: 5,
      category: "Мерч",
      isActive: true,
    },
  ];

  const students: DBStudent[] = [];
  const parents: DBParent[] = [];
  const parentStudentRelations: DBParentStudentRelation[] = [];
  const groups: DBGroup[] = [];
  const groupMembers: DBGroupMember[] = [];
  const lessons: DBLesson[] = [];
  const lessonAttendances: DBLessonAttendance[] = [];
  const homeworkSubmissions: DBHomeworkSubmission[] = [];
  const storeOrders: DBStoreOrder[] = [];
  const foxesLedger: DBFoxesLedger[] = [];

  return {
    users,
    teacherProfiles,
    students,
    parents,
    parentStudentRelations,
    branches,
    classrooms,
    courses,
    groups,
    groupMembers,
    lessons,
    lessonAttendances,
    homeworkSubmissions,
    storeItems,
    storeOrders,
    foxesLedger,
  };
}

// Persistent Store Manager (with file sync)
class JsonPrismaClient {
  private data: FoxDBSchema;

  constructor() {
    this.data = this.loadDatabase();
  }

  private loadDatabase(): FoxDBSchema {
    try {
      if (fs.existsSync(DB_FILE_PATH)) {
        const fileContent = fs.readFileSync(DB_FILE_PATH, "utf-8");
        const parsed = JSON.parse(fileContent);
        if (parsed.users && parsed.lessons) {
          return parsed;
        }
      }
    } catch (e) {
      console.warn("Could not read fox_center_db.json, generating seed data...", e);
    }

    const seed = generateSeedDatabase();
    this.saveDatabase(seed);
    return seed;
  }

  private saveDatabase(dataToSave?: FoxDBSchema): void {
    const toSave = dataToSave || this.data;
    try {
      const dir = path.dirname(DB_FILE_PATH);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      fs.writeFileSync(DB_FILE_PATH, JSON.stringify(toSave, null, 2), "utf-8");
    } catch (e) {
      console.error("Failed to write to fox_center_db.json:", e);
    }
  }

  // Generic helper for unique ID
  private genId(prefix: string): string {
    return `${prefix}-${Date.now().toString().slice(-4)}${Math.random().toString(36).slice(2, 6)}`;
  }

  // --- Users ---
  user = {
    findMany: async (args?: { where?: { role?: UserRole; isSuperAdmin?: boolean }; select?: any; orderBy?: any }) => {
      let result = this.data.users;
      if (args?.where) {
        if (args.where.role) {
          result = result.filter((u) => u.role === args.where!.role);
        }
        if (args.where.isSuperAdmin !== undefined) {
          result = result.filter((u) => Boolean(u.isSuperAdmin) === args.where!.isSuperAdmin);
        }
      }
      return result;
    },
    findUnique: async ({ where }: { where: { id?: string; email?: string; login?: string } }) => {
      return (
        this.data.users.find(
          (u) =>
            (where.id && u.id === where.id) ||
            (where.login && u.login && u.login.toLowerCase() === where.login.toLowerCase()) ||
            (where.login && u.email && u.email.toLowerCase() === where.login.toLowerCase()) ||
            (where.email && u.email && u.email.toLowerCase() === where.email.toLowerCase()) ||
            (where.email && u.login && u.login.toLowerCase() === where.email.toLowerCase())
        ) || null
      );
    },
    findFirst: async ({ where }: { where?: { OR?: Array<{ login?: string; email?: string }>; role?: UserRole; isSuperAdmin?: boolean } } = {}) => {
      if (!where) return this.data.users[0] || null;
      return (
        this.data.users.find((u) => {
          if (where.role && u.role !== where.role) return false;
          if (where.isSuperAdmin !== undefined && Boolean(u.isSuperAdmin) !== where.isSuperAdmin) return false;
          if (where.OR) {
            const matchesOr = where.OR.some((cond) => {
              if (cond.login && u.login && u.login.toLowerCase() === cond.login.toLowerCase()) return true;
              if (cond.email && u.email && u.email.toLowerCase() === cond.email.toLowerCase()) return true;
              return false;
            });
            if (!matchesOr) return false;
          }
          return true;
        }) || null
      );
    },
    create: async ({ data }: { data: Omit<DBUser, "id" | "createdAt" | "updatedAt"> }) => {
      const login = data.login || data.email.split("@")[0];
      const existing = this.data.users.find(
        (u) =>
          (u.email && data.email && u.email.toLowerCase() === data.email.toLowerCase()) ||
          (u.login && login && u.login.toLowerCase() === login.toLowerCase())
      );
      if (existing) throw new Error(`User with login ${login} already exists`);
      const user: DBUser = {
        id: this.genId("usr"),
        login,
        ...data,
        isSuperAdmin: data.isSuperAdmin ?? false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      this.data.users.push(user);
      this.saveDatabase();
      return user;
    },
    update: async ({ where, data }: { where: { id: string }; data: Partial<DBUser> }) => {
      const u = this.data.users.find((user) => user.id === where.id);
      if (!u) throw new Error(`User ${where.id} not found`);
      Object.assign(u, data, { updatedAt: new Date().toISOString() });
      this.saveDatabase();
      return u;
    },
    delete: async ({ where }: { where: { id: string } }) => {
      const idx = this.data.users.findIndex((u) => u.id === where.id);
      if (idx === -1) throw new Error(`User ${where.id} not found`);
      const [deleted] = this.data.users.splice(idx, 1);
      this.saveDatabase();
      return deleted;
    },
  };

  // --- Teacher Profiles ---
  teacherProfile = {
    findMany: async () => this.data.teacherProfiles,
    findUnique: async ({ where }: { where: { id?: string; userId?: string; login?: string } }) => {
      return (
        this.data.teacherProfiles.find(
          (t) =>
            (where.id && t.id === where.id) ||
            (where.userId && t.userId === where.userId) ||
            (where.login && t.login && t.login.toLowerCase() === where.login.toLowerCase())
        ) || null
      );
    },
    create: async ({ data }: { data: Omit<DBTeacherProfile, "id" | "createdAt" | "updatedAt"> & { id?: string } }) => {
      const profile: DBTeacherProfile = {
        id: data.id || this.genId("t"),
        ...data,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      this.data.teacherProfiles.push(profile);
      this.saveDatabase();
      return profile;
    },
    update: async ({ where, data }: { where: { id: string }; data: Partial<DBTeacherProfile> }) => {
      const p = this.data.teacherProfiles.find((tp) => tp.id === where.id);
      if (!p) throw new Error(`TeacherProfile ${where.id} not found`);
      Object.assign(p, data, { updatedAt: new Date().toISOString() });
      this.saveDatabase();
      return p;
    },
  };

  // --- Students ---
  student = {
    findMany: async () => this.data.students,
    findUnique: async ({ where }: { where: { id?: string; userId?: string } }) => {
      return (
        this.data.students.find(
          (s) => (where.id && s.id === where.id) || (where.userId && s.userId === where.userId)
        ) || null
      );
    },
    create: async ({ data }: { data: Omit<DBStudent, "id" | "createdAt" | "updatedAt"> & { id?: string } }) => {
      const student: DBStudent = {
        id: data.id || this.genId("s"),
        ...data,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      this.data.students.push(student);
      this.saveDatabase();
      return student;
    },
    update: async ({ where, data }: { where: { id: string }; data: Partial<DBStudent> }) => {
      const s = this.data.students.find((st) => st.id === where.id);
      if (!s) throw new Error(`Student ${where.id} not found`);
      Object.assign(s, data, { updatedAt: new Date().toISOString() });
      this.saveDatabase();
      return s;
    },
  };

  // --- Parents ---
  parent = {
    findMany: async () => this.data.parents,
    findUnique: async ({ where }: { where: { id?: string; userId?: string } }) => {
      return (
        this.data.parents.find(
          (p) => (where.id && p.id === where.id) || (where.userId && p.userId === where.userId)
        ) || null
      );
    },
    create: async ({ data }: { data: Omit<DBParent, "id" | "createdAt" | "updatedAt"> }) => {
      const parent: DBParent = {
        id: this.genId("par"),
        ...data,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      this.data.parents.push(parent);
      this.saveDatabase();
      return parent;
    },
  };

  // --- Parent-Student Relations ---
  parentStudentRelation = {
    findMany: async ({ where }: { where?: { parentUserId?: string; studentUserId?: string } } = {}) => {
      return this.data.parentStudentRelations.filter((r) => {
        if (where?.parentUserId && r.parentUserId !== where.parentUserId) return false;
        if (where?.studentUserId && r.studentUserId !== where.studentUserId) return false;
        return true;
      });
    },
    create: async ({ data }: { data: Omit<DBParentStudentRelation, "id" | "createdAt"> }) => {
      const rel: DBParentStudentRelation = {
        id: this.genId("psr"),
        ...data,
        createdAt: new Date().toISOString(),
      };
      this.data.parentStudentRelations.push(rel);
      this.saveDatabase();
      return rel;
    },
  };

  // --- Branches & Classrooms ---
  branch = {
    findMany: async ({ where }: { where?: { isActive?: boolean } } = {}) => {
      return this.data.branches.filter((b) => {
        if (where?.isActive !== undefined && b.isActive !== where.isActive) return false;
        return true;
      });
    },
    findUnique: async ({ where }: { where: { id: string } }) => {
      return this.data.branches.find((b) => b.id === where.id) || null;
    },
    create: async ({
      data,
    }: {
      data: {
        id?: string;
        name: string;
        shortName?: string;
        address?: string;
        phone?: string;
        colorBadge?: string;
        isActive?: boolean;
      };
    }) => {
      const branch: DBBranch = {
        id: data.id || this.genId("br"),
        name: data.name,
        shortName: data.shortName || data.name,
        address: data.address || "",
        phone: data.phone || "",
        colorBadge: data.colorBadge || "bg-purple-100 text-purple-800 border-purple-200",
        isActive: data.isActive !== undefined ? data.isActive : true,
      };
      this.data.branches.push(branch);
      this.saveDatabase();
      return branch;
    },
    update: async ({ where, data }: { where: { id: string }; data: Partial<DBBranch> }) => {
      const b = this.data.branches.find((br) => br.id === where.id);
      if (!b) throw new Error(`Branch ${where.id} not found`);
      Object.assign(b, data);
      this.saveDatabase();
      return b;
    },
    delete: async ({ where }: { where: { id: string } }) => {
      // Soft delete: sets isActive to false
      const b = this.data.branches.find((br) => br.id === where.id);
      if (!b) throw new Error(`Branch ${where.id} not found`);
      b.isActive = false;
      this.saveDatabase();
      return b;
    },
  };

  classroom = {
    findMany: async ({ where }: { where?: { branchId?: string; isActive?: boolean } } = {}) => {
      return this.data.classrooms.filter((c) => {
        if (where?.branchId && c.branchId !== where.branchId) return false;
        if (where?.isActive !== undefined && c.isActive !== where.isActive) return false;
        return true;
      });
    },
    findUnique: async ({ where }: { where: { id: string } }) => {
      return this.data.classrooms.find((c) => c.id === where.id) || null;
    },
    create: async ({ data }: { data: Omit<DBClassroom, "id"> }) => {
      const branch = this.data.branches.find((b) => b.id === data.branchId);
      const classroom: DBClassroom = {
        id: this.genId("c"),
        ...data,
        branchName: branch ? branch.shortName || branch.name : data.branchName || "",
        isActive: data.isActive !== undefined ? data.isActive : true,
      };
      this.data.classrooms.push(classroom);
      this.saveDatabase();
      return classroom;
    },
    update: async ({ where, data }: { where: { id: string }; data: Partial<DBClassroom> }) => {
      const c = this.data.classrooms.find((cl) => cl.id === where.id);
      if (!c) throw new Error(`Classroom ${where.id} not found`);
      if (data.branchId && data.branchId !== c.branchId) {
        const branch = this.data.branches.find((b) => b.id === data.branchId);
        if (branch) {
          c.branchName = branch.shortName || branch.name;
        }
      }
      Object.assign(c, data);
      this.saveDatabase();
      return c;
    },
    delete: async ({ where }: { where: { id: string } }) => {
      // Soft delete: sets isActive to false
      const c = this.data.classrooms.find((cl) => cl.id === where.id);
      if (!c) throw new Error(`Classroom ${where.id} not found`);
      c.isActive = false;
      this.saveDatabase();
      return c;
    },
  };

  // --- Courses & Groups ---
  course = {
    findMany: async ({ where }: { where?: { isActive?: boolean; type?: CourseType } } = {}) => {
      return this.data.courses.filter((c) => {
        if (where?.isActive !== undefined && c.isActive !== where.isActive) return false;
        if (where?.type && c.type !== where.type) return false;
        return true;
      });
    },
    findUnique: async ({ where }: { where: { id: string } }) => {
      return this.data.courses.find((c) => c.id === where.id) || null;
    },
    create: async ({
      data,
    }: {
      data: {
        id?: string;
        title: string;
        category?: string;
        colorCode?: string;
        type: CourseType;
        durationMinutes?: number;
        isActive?: boolean;
      };
    }) => {
      const course: DBCourse = {
        id: data.id || this.genId("crs"),
        title: data.title,
        category: data.category || "Общий курс",
        colorCode: data.colorCode || (data.type === "ENT" ? "#2563EB" : "#7C3AED"),
        type: data.type || "SS",
        durationMinutes: data.durationMinutes || (data.type === "ENT" ? 45 : 60),
        isActive: data.isActive !== undefined ? data.isActive : true,
      };
      this.data.courses.push(course);
      this.saveDatabase();
      return course;
    },
    update: async ({ where, data }: { where: { id: string }; data: Partial<DBCourse> }) => {
      const c = this.data.courses.find((crs) => crs.id === where.id);
      if (!c) throw new Error(`Course ${where.id} not found`);
      Object.assign(c, data);
      this.saveDatabase();
      return c;
    },
    delete: async ({ where }: { where: { id: string } }) => {
      // Soft delete: sets isActive to false
      const c = this.data.courses.find((crs) => crs.id === where.id);
      if (!c) throw new Error(`Course ${where.id} not found`);
      c.isActive = false;
      this.saveDatabase();
      return c;
    },
  };

  group = {
    findMany: async ({ where }: { where?: { isActive?: boolean; gradeLevel?: number } } = {}) => {
      return this.data.groups.filter((g) => {
        if (where?.isActive !== undefined && (g.isActive ?? true) !== where.isActive) return false;
        if (where?.gradeLevel !== undefined && g.gradeLevel !== where.gradeLevel) return false;
        return true;
      });
    },
    findUnique: async ({ where }: { where: { id: string } }) => {
      return this.data.groups.find((g) => g.id === where.id) || null;
    },
    create: async ({ data }: { data: Omit<DBGroup, "id"> }) => {
      const group: DBGroup = {
        id: this.genId("grp"),
        ...data,
        studentCount: data.studentCount ?? 0,
        isActive: data.isActive ?? true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      this.data.groups.push(group);
      this.saveDatabase();
      return group;
    },
    update: async ({ where, data }: { where: { id: string }; data: Partial<DBGroup> }) => {
      const group = this.data.groups.find((g) => g.id === where.id);
      if (!group) throw new Error(`Group ${where.id} not found`);
      Object.assign(group, data, { updatedAt: new Date().toISOString() });
      this.saveDatabase();
      return group;
    },
    delete: async ({ where }: { where: { id: string } }) => {
      const idx = this.data.groups.findIndex((g) => g.id === where.id);
      if (idx === -1) throw new Error(`Group ${where.id} not found`);
      const [deleted] = this.data.groups.splice(idx, 1);
      // clean up group members
      this.data.groupMembers = this.data.groupMembers.filter((gm) => gm.groupId !== where.id);
      this.saveDatabase();
      return deleted;
    },
  };

  groupMember = {
    findMany: async ({ where }: { where?: { groupId?: string; studentId?: string } } = {}) => {
      return this.data.groupMembers.filter((gm) => {
        if (where?.groupId && gm.groupId !== where.groupId) return false;
        if (where?.studentId && gm.studentId !== where.studentId) return false;
        return true;
      });
    },
    create: async ({ data }: { data: Omit<DBGroupMember, "id" | "joinedAt"> }) => {
      const existing = this.data.groupMembers.find(
        (gm) => gm.studentId === data.studentId && (gm.courseId === data.courseId || gm.groupId === data.groupId)
      );
      if (existing) {
        // If already in this group, just return it
        if (existing.groupId === data.groupId) return existing;
        throw new Error(`Student ${data.studentId} is already in a group`);
      }
      const member: DBGroupMember = {
        id: this.genId("gm"),
        ...data,
        joinedAt: new Date().toISOString(),
      };
      this.data.groupMembers.push(member);
      // Update group student count
      const grp = this.data.groups.find((g) => g.id === data.groupId);
      if (grp) grp.studentCount = (grp.studentCount || 0) + 1;
      this.saveDatabase();
      return member;
    },
    delete: async ({ where }: { where: { id?: string; groupId?: string; studentId?: string } }) => {
      const idx = this.data.groupMembers.findIndex((gm) => {
        if (where.id && gm.id === where.id) return true;
        if (where.groupId && where.studentId && gm.groupId === where.groupId && gm.studentId === where.studentId) return true;
        return false;
      });
      if (idx !== -1) {
        const [deleted] = this.data.groupMembers.splice(idx, 1);
        const grp = this.data.groups.find((g) => g.id === deleted.groupId);
        if (grp && (grp.studentCount || 0) > 0) grp.studentCount -= 1;
        this.saveDatabase();
        return deleted;
      }
      return null;
    },
  };

  // --- Lessons ---
  lesson = {
    findMany: async () => this.data.lessons,
    findUnique: async ({ where }: { where: { id: string } }) => {
      return this.data.lessons.find((l) => l.id === where.id) || null;
    },
    create: async ({ data }: { data: Omit<DBLesson, "id" | "createdAt" | "updatedAt"> }) => {
      const lesson: DBLesson = {
        id: this.genId("les"),
        ...data,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      this.data.lessons.unshift(lesson);
      this.saveDatabase();
      return lesson;
    },
    update: async ({ where, data }: { where: { id: string }; data: Partial<DBLesson> }) => {
      const l = this.data.lessons.find((les) => les.id === where.id);
      if (!l) throw new Error(`Lesson ${where.id} not found`);
      Object.assign(l, data, { updatedAt: new Date().toISOString() });
      this.saveDatabase();
      return l;
    },
    delete: async ({ where }: { where: { id: string } }) => {
      const idx = this.data.lessons.findIndex((l) => l.id === where.id);
      if (idx === -1) throw new Error(`Lesson ${where.id} not found`);
      const [deleted] = this.data.lessons.splice(idx, 1);
      // clean up attendances for this lesson if any
      this.data.lessonAttendances = this.data.lessonAttendances.filter((a) => a.lessonId !== where.id);
      this.saveDatabase();
      return deleted;
    },
  };

  // --- Attendances ---
  lessonAttendance = {
    findMany: async ({ where }: { where?: { lessonId?: string; studentId?: string } } = {}) => {
      return this.data.lessonAttendances.filter((a) => {
        if (where?.lessonId && a.lessonId !== where.lessonId) return false;
        if (where?.studentId && a.studentId !== where.studentId) return false;
        return true;
      });
    },
    create: async ({ data }: { data: Omit<DBLessonAttendance, "id" | "createdAt"> }) => {
      const att: DBLessonAttendance = {
        id: this.genId("att"),
        ...data,
        createdAt: new Date().toISOString(),
      };
      this.data.lessonAttendances.push(att);
      this.saveDatabase();
      return att;
    },
    upsert: async ({
      where,
      create,
      update,
    }: {
      where: { lessonId_studentId: { lessonId: string; studentId: string } };
      create: Omit<DBLessonAttendance, "id" | "createdAt">;
      update: Partial<DBLessonAttendance>;
    }) => {
      const existing = this.data.lessonAttendances.find(
        (a) =>
          a.lessonId === where.lessonId_studentId.lessonId &&
          a.studentId === where.lessonId_studentId.studentId
      );
      if (existing) {
        Object.assign(existing, update);
        this.saveDatabase();
        return existing;
      }
      return this.lessonAttendance.create({ data: create });
    },
  };

  // --- Homework Submissions ---
  homeworkSubmission = {
    findMany: async ({ where }: { where?: { lessonId?: string; studentId?: string; status?: HomeworkStatus } } = {}) => {
      return this.data.homeworkSubmissions.filter((h) => {
        if (where?.lessonId && h.lessonId !== where.lessonId) return false;
        if (where?.studentId && h.studentId !== where.studentId) return false;
        if (where?.status && h.status !== where.status) return false;
        return true;
      });
    },
    findFirst: async ({ where }: { where?: { lessonId?: string; studentId?: string; id?: string } }) => {
      return (
        this.data.homeworkSubmissions.find((h) => {
          if (where?.id && h.id !== where.id) return false;
          if (where?.lessonId && h.lessonId !== where.lessonId) return false;
          if (where?.studentId && h.studentId !== where.studentId) return false;
          return true;
        }) || null
      );
    },
    findUnique: async ({
      where,
    }: {
      where: { id?: string; lessonId_studentId?: { lessonId: string; studentId: string } };
    }) => {
      if (where.id) {
        return this.data.homeworkSubmissions.find((h) => h.id === where.id) || null;
      }
      if (where.lessonId_studentId) {
        return (
          this.data.homeworkSubmissions.find(
            (h) =>
              h.lessonId === where.lessonId_studentId?.lessonId &&
              h.studentId === where.lessonId_studentId?.studentId
          ) || null
        );
      }
      return null;
    },
    create: async ({ data }: { data: Omit<DBHomeworkSubmission, "id" | "submittedAt"> }) => {
      const hw: DBHomeworkSubmission = {
        id: this.genId("hw"),
        ...data,
        submittedAt: new Date().toISOString(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      this.data.homeworkSubmissions.push(hw);
      this.saveDatabase();
      return hw;
    },
    update: async ({
      where,
      data,
    }: {
      where: { id?: string; lessonId_studentId?: { lessonId: string; studentId: string } };
      data: Partial<DBHomeworkSubmission>;
    }) => {
      const existing = this.data.homeworkSubmissions.find((h) => {
        if (where.id && h.id === where.id) return true;
        if (
          where.lessonId_studentId &&
          h.lessonId === where.lessonId_studentId.lessonId &&
          h.studentId === where.lessonId_studentId.studentId
        ) {
          return true;
        }
        return false;
      });
      if (!existing) throw new Error("Homework submission not found");
      Object.assign(existing, data, { updatedAt: new Date().toISOString() });
      this.saveDatabase();
      return existing;
    },
    upsert: async ({
      where,
      create,
      update,
    }: {
      where: { lessonId_studentId: { lessonId: string; studentId: string } };
      create: Omit<DBHomeworkSubmission, "id" | "submittedAt">;
      update: Partial<DBHomeworkSubmission>;
    }) => {
      const existing = this.data.homeworkSubmissions.find(
        (h) =>
          h.lessonId === where.lessonId_studentId.lessonId &&
          h.studentId === where.lessonId_studentId.studentId
      );
      if (existing) {
        Object.assign(existing, update, {
          submittedAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        });
        this.saveDatabase();
        return existing;
      }
      return this.homeworkSubmission.create({ data: create });
    },
  };

  // --- Store Items & Orders ---
  storeItem = {
    findMany: async () => this.data.storeItems,
    findUnique: async ({ where }: { where: { id: string } }) => {
      return this.data.storeItems.find((i) => i.id === where.id) || null;
    },
    create: async ({ data }: { data: Omit<DBStoreItem, "id"> }) => {
      const item: DBStoreItem = { id: this.genId("itm"), ...data };
      this.data.storeItems.push(item);
      this.saveDatabase();
      return item;
    },
    update: async ({ where, data }: { where: { id: string }; data: Partial<DBStoreItem> }) => {
      const item = this.data.storeItems.find((i) => i.id === where.id);
      if (!item) throw new Error(`StoreItem ${where.id} not found`);
      Object.assign(item, data);
      this.saveDatabase();
      return item;
    },
  };

  storeOrder = {
    findMany: async () => this.data.storeOrders,
    findUnique: async ({ where }: { where: { id: string } }) => {
      return this.data.storeOrders.find((o) => o.id === where.id) || null;
    },
    create: async ({ data }: { data: Omit<DBStoreOrder, "id" | "createdAt" | "updatedAt"> }) => {
      const order: DBStoreOrder = {
        id: this.genId("ord"),
        ...data,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      this.data.storeOrders.push(order);
      this.saveDatabase();
      return order;
    },
    update: async ({ where, data }: { where: { id: string }; data: Partial<DBStoreOrder> }) => {
      const ord = this.data.storeOrders.find((o) => o.id === where.id);
      if (!ord) throw new Error(`StoreOrder ${where.id} not found`);
      Object.assign(ord, data, { updatedAt: new Date().toISOString() });
      this.saveDatabase();
      return ord;
    },
  };

  // --- Foxes Ledger ---
  foxesLedger = {
    findMany: async ({ where }: { where?: { studentId?: string } } = {}) => {
      return this.data.foxesLedger.filter((fl) => {
        if (where?.studentId && fl.studentId !== where.studentId) return false;
        return true;
      });
    },
    create: async ({ data }: { data: Omit<DBFoxesLedger, "id" | "createdAt"> }) => {
      const ledger: DBFoxesLedger = {
        id: this.genId("fl"),
        ...data,
        createdAt: new Date().toISOString(),
      };
      this.data.foxesLedger.push(ledger);
      this.saveDatabase();
      return ledger;
    },
  };
}

// Global Singleton to ensure one instance across Next.js reloads
declare global {
  // eslint-disable-next-line no-var
  var __globalPrismaInstance: JsonPrismaClient | undefined;
}

export const prisma = global.__globalPrismaInstance || new JsonPrismaClient();
if (process.env.NODE_ENV !== "production") {
  global.__globalPrismaInstance = prisma;
}
