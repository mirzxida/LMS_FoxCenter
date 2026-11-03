"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.prisma = void 0;
const fs_1 = require("fs");
const path_1 = require("path");
const DB_FILE_PATH = path_1.default.join(process.cwd(), "database", "fox_center_db.json");
// Helper to generate seed data if database file doesn't exist
function generateSeedDatabase() {
    const now = new Date();
    const users = [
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
    const teacherProfiles = [
        {
            id: "t-1",
            userId: "usr-teacher-1",
            fullName: "Анна Сергеевна Соколова",
            login: "sokolova",
            password: "teacher123",
            phone: "+7 (999) 111-22-33",
            ratePerLesson: 1500,
            isActive: true,
            subject: "Олимпиадная математика",
            createdAt: now.toISOString(),
            updatedAt: now.toISOString(),
        },
    ];
    const branches = [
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
    const classrooms = [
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
    const courses = [
        {
            id: "crs-math",
            title: "Олимпиадная математика",
            category: "Точные науки",
            colorCode: "#7C3AED",
            isActive: true,
        },
        {
            id: "crs-robotics",
            title: "Python и Робототехника",
            category: "IT и программирование",
            colorCode: "#F97316",
            isActive: true,
        },
    ];
    const storeItems = [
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
    const students = [];
    const parents = [];
    const parentStudentRelations = [];
    const groups = [];
    const groupMembers = [];
    const lessons = [];
    const lessonAttendances = [];
    const homeworkSubmissions = [];
    const storeOrders = [];
    const foxesLedger = [];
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
    data;
    constructor() {
        this.data = this.loadDatabase();
    }
    loadDatabase() {
        try {
            if (fs_1.default.existsSync(DB_FILE_PATH)) {
                const fileContent = fs_1.default.readFileSync(DB_FILE_PATH, "utf-8");
                const parsed = JSON.parse(fileContent);
                if (parsed.users && parsed.lessons) {
                    return parsed;
                }
            }
        }
        catch (e) {
            console.warn("Could not read fox_center_db.json, generating seed data...", e);
        }
        const seed = generateSeedDatabase();
        this.saveDatabase(seed);
        return seed;
    }
    saveDatabase(dataToSave) {
        const toSave = dataToSave || this.data;
        try {
            const dir = path_1.default.dirname(DB_FILE_PATH);
            if (!fs_1.default.existsSync(dir)) {
                fs_1.default.mkdirSync(dir, { recursive: true });
            }
            fs_1.default.writeFileSync(DB_FILE_PATH, JSON.stringify(toSave, null, 2), "utf-8");
        }
        catch (e) {
            console.error("Failed to write to fox_center_db.json:", e);
        }
    }
    // Generic helper for unique ID
    genId(prefix) {
        return `${prefix}-${Date.now().toString().slice(-4)}${Math.random().toString(36).slice(2, 6)}`;
    }
    // --- Users ---
    user = {
        findMany: async () => this.data.users,
        findUnique: async ({ where }) => {
            return (this.data.users.find((u) => (where.id && u.id === where.id) ||
                (where.login && u.login && u.login.toLowerCase() === where.login.toLowerCase()) ||
                (where.login && u.email && u.email.toLowerCase() === where.login.toLowerCase()) ||
                (where.email && u.email && u.email.toLowerCase() === where.email.toLowerCase()) ||
                (where.email && u.login && u.login.toLowerCase() === where.email.toLowerCase())) || null);
        },
        create: async ({ data }) => {
            const login = data.login || data.email.split("@")[0];
            const existing = this.data.users.find((u) => (u.email && data.email && u.email.toLowerCase() === data.email.toLowerCase()) ||
                (u.login && login && u.login.toLowerCase() === login.toLowerCase()));
            if (existing)
                throw new Error(`User with login ${login} already exists`);
            const user = {
                id: this.genId("usr"),
                login,
                ...data,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
            };
            this.data.users.push(user);
            this.saveDatabase();
            return user;
        },
    };
    // --- Teacher Profiles ---
    teacherProfile = {
        findMany: async () => this.data.teacherProfiles,
        findUnique: async ({ where }) => {
            return (this.data.teacherProfiles.find((t) => (where.id && t.id === where.id) ||
                (where.userId && t.userId === where.userId) ||
                (where.login && t.login && t.login.toLowerCase() === where.login.toLowerCase())) || null);
        },
        create: async ({ data }) => {
            const profile = {
                id: data.id || this.genId("t"),
                ...data,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
            };
            this.data.teacherProfiles.push(profile);
            this.saveDatabase();
            return profile;
        },
        update: async ({ where, data }) => {
            const p = this.data.teacherProfiles.find((tp) => tp.id === where.id);
            if (!p)
                throw new Error(`TeacherProfile ${where.id} not found`);
            Object.assign(p, data, { updatedAt: new Date().toISOString() });
            this.saveDatabase();
            return p;
        },
    };
    // --- Students ---
    student = {
        findMany: async () => this.data.students,
        findUnique: async ({ where }) => {
            return (this.data.students.find((s) => (where.id && s.id === where.id) || (where.userId && s.userId === where.userId)) || null);
        },
        create: async ({ data }) => {
            const student = {
                id: data.id || this.genId("s"),
                ...data,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
            };
            this.data.students.push(student);
            this.saveDatabase();
            return student;
        },
        update: async ({ where, data }) => {
            const s = this.data.students.find((st) => st.id === where.id);
            if (!s)
                throw new Error(`Student ${where.id} not found`);
            Object.assign(s, data, { updatedAt: new Date().toISOString() });
            this.saveDatabase();
            return s;
        },
    };
    // --- Parents ---
    parent = {
        findMany: async () => this.data.parents,
        findUnique: async ({ where }) => {
            return (this.data.parents.find((p) => (where.id && p.id === where.id) || (where.userId && p.userId === where.userId)) || null);
        },
        create: async ({ data }) => {
            const parent = {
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
        findMany: async ({ where } = {}) => {
            return this.data.parentStudentRelations.filter((r) => {
                if (where?.parentUserId && r.parentUserId !== where.parentUserId)
                    return false;
                if (where?.studentUserId && r.studentUserId !== where.studentUserId)
                    return false;
                return true;
            });
        },
        create: async ({ data }) => {
            const rel = {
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
        findMany: async () => this.data.branches,
        findUnique: async ({ where }) => {
            return this.data.branches.find((b) => b.id === where.id) || null;
        },
        create: async ({ data }) => {
            const branch = {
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
    };
    classroom = {
        findMany: async ({ where } = {}) => {
            return this.data.classrooms.filter((c) => {
                if (where?.branchId && c.branchId !== where.branchId)
                    return false;
                if (where?.isActive !== undefined && c.isActive !== where.isActive)
                    return false;
                return true;
            });
        },
        findUnique: async ({ where }) => {
            return this.data.classrooms.find((c) => c.id === where.id) || null;
        },
        create: async ({ data }) => {
            const branch = this.data.branches.find((b) => b.id === data.branchId);
            const classroom = {
                id: this.genId("c"),
                ...data,
                branchName: branch ? branch.shortName || branch.name : data.branchName || "",
                isActive: data.isActive !== undefined ? data.isActive : true,
            };
            this.data.classrooms.push(classroom);
            this.saveDatabase();
            return classroom;
        },
        update: async ({ where, data }) => {
            const c = this.data.classrooms.find((cl) => cl.id === where.id);
            if (!c)
                throw new Error(`Classroom ${where.id} not found`);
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
        delete: async ({ where }) => {
            // Soft delete: sets isActive to false
            const c = this.data.classrooms.find((cl) => cl.id === where.id);
            if (!c)
                throw new Error(`Classroom ${where.id} not found`);
            c.isActive = false;
            this.saveDatabase();
            return c;
        },
    };
    // --- Courses & Groups ---
    course = {
        findMany: async () => this.data.courses,
        findUnique: async ({ where }) => {
            return this.data.courses.find((c) => c.id === where.id) || null;
        },
    };
    group = {
        findMany: async () => this.data.groups,
        findUnique: async ({ where }) => {
            return this.data.groups.find((g) => g.id === where.id) || null;
        },
        create: async ({ data }) => {
            const group = { id: this.genId("g"), ...data };
            this.data.groups.push(group);
            this.saveDatabase();
            return group;
        },
    };
    groupMember = {
        findMany: async ({ where } = {}) => {
            return this.data.groupMembers.filter((gm) => {
                if (where?.groupId && gm.groupId !== where.groupId)
                    return false;
                if (where?.studentId && gm.studentId !== where.studentId)
                    return false;
                return true;
            });
        },
        create: async ({ data }) => {
            const existing = this.data.groupMembers.find((gm) => gm.studentId === data.studentId && gm.courseId === data.courseId);
            if (existing) {
                throw new Error(`Student ${data.studentId} is already in a group for course ${data.courseId}`);
            }
            const member = {
                id: this.genId("gm"),
                ...data,
                joinedAt: new Date().toISOString(),
            };
            this.data.groupMembers.push(member);
            // Update group student count
            const grp = this.data.groups.find((g) => g.id === data.groupId);
            if (grp)
                grp.studentCount += 1;
            this.saveDatabase();
            return member;
        },
    };
    // --- Lessons ---
    lesson = {
        findMany: async () => this.data.lessons,
        findUnique: async ({ where }) => {
            return this.data.lessons.find((l) => l.id === where.id) || null;
        },
        create: async ({ data }) => {
            const lesson = {
                id: this.genId("les"),
                ...data,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
            };
            this.data.lessons.unshift(lesson);
            this.saveDatabase();
            return lesson;
        },
        update: async ({ where, data }) => {
            const l = this.data.lessons.find((les) => les.id === where.id);
            if (!l)
                throw new Error(`Lesson ${where.id} not found`);
            Object.assign(l, data, { updatedAt: new Date().toISOString() });
            this.saveDatabase();
            return l;
        },
    };
    // --- Attendances ---
    lessonAttendance = {
        findMany: async ({ where } = {}) => {
            return this.data.lessonAttendances.filter((a) => {
                if (where?.lessonId && a.lessonId !== where.lessonId)
                    return false;
                if (where?.studentId && a.studentId !== where.studentId)
                    return false;
                return true;
            });
        },
        create: async ({ data }) => {
            const att = {
                id: this.genId("att"),
                ...data,
                createdAt: new Date().toISOString(),
            };
            this.data.lessonAttendances.push(att);
            this.saveDatabase();
            return att;
        },
        upsert: async ({ where, create, update, }) => {
            const existing = this.data.lessonAttendances.find((a) => a.lessonId === where.lessonId_studentId.lessonId &&
                a.studentId === where.lessonId_studentId.studentId);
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
        findMany: async ({ where } = {}) => {
            return this.data.homeworkSubmissions.filter((h) => {
                if (where?.lessonId && h.lessonId !== where.lessonId)
                    return false;
                if (where?.studentId && h.studentId !== where.studentId)
                    return false;
                return true;
            });
        },
        create: async ({ data }) => {
            const hw = {
                id: this.genId("hw"),
                ...data,
                submittedAt: new Date().toISOString(),
            };
            this.data.homeworkSubmissions.push(hw);
            this.saveDatabase();
            return hw;
        },
    };
    // --- Store Items & Orders ---
    storeItem = {
        findMany: async () => this.data.storeItems,
        findUnique: async ({ where }) => {
            return this.data.storeItems.find((i) => i.id === where.id) || null;
        },
        create: async ({ data }) => {
            const item = { id: this.genId("itm"), ...data };
            this.data.storeItems.push(item);
            this.saveDatabase();
            return item;
        },
        update: async ({ where, data }) => {
            const item = this.data.storeItems.find((i) => i.id === where.id);
            if (!item)
                throw new Error(`StoreItem ${where.id} not found`);
            Object.assign(item, data);
            this.saveDatabase();
            return item;
        },
    };
    storeOrder = {
        findMany: async () => this.data.storeOrders,
        findUnique: async ({ where }) => {
            return this.data.storeOrders.find((o) => o.id === where.id) || null;
        },
        create: async ({ data }) => {
            const order = {
                id: this.genId("ord"),
                ...data,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
            };
            this.data.storeOrders.push(order);
            this.saveDatabase();
            return order;
        },
        update: async ({ where, data }) => {
            const ord = this.data.storeOrders.find((o) => o.id === where.id);
            if (!ord)
                throw new Error(`StoreOrder ${where.id} not found`);
            Object.assign(ord, data, { updatedAt: new Date().toISOString() });
            this.saveDatabase();
            return ord;
        },
    };
    // --- Foxes Ledger ---
    foxesLedger = {
        findMany: async ({ where } = {}) => {
            return this.data.foxesLedger.filter((fl) => {
                if (where?.studentId && fl.studentId !== where.studentId)
                    return false;
                return true;
            });
        },
        create: async ({ data }) => {
            const ledger = {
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
exports.prisma = global.__globalPrismaInstance || new JsonPrismaClient();
if (process.env.NODE_ENV !== "production") {
    global.__globalPrismaInstance = exports.prisma;
}
