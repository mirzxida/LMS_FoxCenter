const fs = require("fs");
const path = require("path");

const dbPath = path.join(__dirname, "..", "database", "fox_center_db.json");

const now = new Date().toISOString();

const cleanDatabase = {
  users: [
    {
      id: "usr-admin",
      login: "admin",
      email: "admin@foxcenter.ru",
      passwordHash: "admin123",
      name: "Администратор Центра",
      role: "admin",
      phone: "+7 (495) 777-00-01",
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "usr-curator",
      login: "curator",
      email: "curator@foxcenter.ru",
      passwordHash: "curator123",
      name: "Мария Викторовна (Куратор)",
      role: "curator",
      phone: "+7 (495) 777-00-02",
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "usr-teacher-1",
      login: "sokolova",
      email: "teacher@foxcenter.ru",
      passwordHash: "teacher123",
      name: "Анна Сергеевна Соколова",
      role: "teacher",
      phone: "+7 (999) 111-22-33",
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "usr-student-1",
      login: "student",
      email: "student@foxcenter.ru",
      passwordHash: "student123",
      name: "Михаил Воронов",
      role: "student",
      phone: "+7 (999) 123-45-67",
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "usr-parent-1",
      login: "parent",
      email: "parent@foxcenter.ru",
      passwordHash: "parent123",
      name: "Сергей Михайлович Воронов",
      role: "parent",
      phone: "+7 (999) 777-88-99",
      createdAt: now,
      updatedAt: now,
    },
  ],
  teacherProfiles: [
    {
      id: "t-1",
      userId: "usr-teacher-1",
      fullName: "Анна Сергеевна Соколова",
      login: "sokolova",
      password: "teacher123",
      phone: "+7 (999) 111-22-33",
      rateSs: 1800,
      rateEnt: 2200,
      ratePerLesson: 1800,
      isActive: true,
      subject: "Олимпиадная математика",
      createdAt: now,
      updatedAt: now,
    },
  ],
  branches: [
    {
      id: "br-turkestan",
      name: "Филиал Туркестан",
      shortName: "Туркестан",
      address: "ул. Туркестан, д. 14",
      phone: "+7 (7172) 77-01-01",
      colorBadge: "bg-purple-100 text-purple-800 border-purple-200",
      isActive: true,
    },
    {
      id: "br-bm",
      name: "Филиал БМ",
      shortName: "БМ",
      address: "пр. Мангилик Ел, д. 28",
      phone: "+7 (7172) 77-01-02",
      colorBadge: "bg-blue-100 text-blue-800 border-blue-200",
      isActive: true,
    },
    {
      id: "br-zhagalau",
      name: "Филиал Жагалау",
      shortName: "Жагалау",
      address: "ул. Чингиза Айтматова, д. 36",
      phone: "+7 (7172) 77-01-03",
      colorBadge: "bg-emerald-100 text-emerald-800 border-emerald-200",
      isActive: true,
    },
  ],
  classrooms: [
    {
      id: "c-trk-101",
      branchId: "br-turkestan",
      branchName: "Туркестан",
      name: "Кабинет 101 (Лекторий)",
      capacity: 20,
      equipment: "Интерактивная доска, проектор",
      isActive: true,
    },
    {
      id: "c-trk-102",
      branchId: "br-turkestan",
      branchName: "Туркестан",
      name: "Кабинет 102 (Практикум)",
      capacity: 15,
      equipment: "Маркерная доска",
      isActive: true,
    },
    {
      id: "c-bm-201",
      branchId: "br-bm",
      branchName: "БМ",
      name: "Кабинет 201 (IT Лаборатория)",
      capacity: 14,
      equipment: "Компьютеры, наборы Lego Spike",
      isActive: true,
    },
    {
      id: "c-bm-202",
      branchId: "br-bm",
      branchName: "БМ",
      name: "Кабинет 202 (Математика)",
      capacity: 16,
      equipment: "Маркерная доска, проектор",
      isActive: true,
    },
    {
      id: "c-zhag-301",
      branchId: "br-zhagalau",
      branchName: "Жагалау",
      name: "Кабинет 301 (Робототехника)",
      capacity: 12,
      equipment: "Робототехнические комплексы, ПК",
      isActive: true,
    },
    {
      id: "c-zhag-302",
      branchId: "br-zhagalau",
      branchName: "Жагалау",
      name: "Кабинет 302 (Семинарская)",
      capacity: 18,
      equipment: "Проектор, флипчарт",
      isActive: true,
    },
  ],
  courses: [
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
  ],
  storeItems: [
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
  ],
  students: [],
  parents: [],
  parentStudentRelations: [],
  groups: [
    { id: "g-5a", name: "5-А", gradeLevel: 5, studentCount: 0, createdAt: now },
    { id: "g-5b", name: "5-Б", gradeLevel: 5, studentCount: 0, createdAt: now },
    { id: "g-6a", name: "6-А", gradeLevel: 6, studentCount: 0, createdAt: now },
    { id: "g-7a", name: "7-А", gradeLevel: 7, studentCount: 0, createdAt: now },
    { id: "g-7b", name: "7-Б", gradeLevel: 7, studentCount: 0, createdAt: now },
  ],
  groupMembers: [],
  lessons: [],
  lessonAttendances: [],
  homeworkSubmissions: [],
  storeOrders: [],
  foxesLedger: [],
};

fs.mkdirSync(path.dirname(dbPath), { recursive: true });
fs.writeFileSync(dbPath, JSON.stringify(cleanDatabase, null, 2), "utf-8");

console.log("=================================================");
console.log("🦊 FOX CENTER LMS — СБРОС БАЗЫ ДАННЫХ (DB:RESET)");
console.log("=================================================");
console.log("✓ Очищены все уроки (Lessons) и посещаемость");
console.log("✓ Очищены студенты, родители и связки");
console.log("✓ Сохранены 5 базовых классов/когорт: 5-А, 5-Б, 6-А, 7-А, 7-Б");
console.log("✓ Очищена история заказов и транзакций Foxes");
console.log("-------------------------------------------------");
console.log("✓ Сохранены 5 базовых учетных записей (Вход по логину):");
console.log("  • Логин: admin    (пароль: admin123 / 123)  -> Роль: admin");
console.log("  • Логин: curator  (пароль: curator123 / 123) -> Роль: curator");
console.log("  • Логин: sokolova (пароль: teacher123 / 123) -> Роль: teacher");
console.log("  • Логин: student  (пароль: student123 / 123) -> Роль: student");
console.log("  • Логин: parent   (пароль: parent123 / 123)  -> Роль: parent");
console.log("✓ Базовые 3 филиала: «Туркестан», «БМ», «Жагалау»");
console.log("✓ 6 базовых кабинетов (по 2 на филиал)");
console.log("✓ Сохранены 2 базовых курса и 2 товара магазина");
console.log(`✓ Файл БД успешно обновлен: ${dbPath}`);
console.log("=================================================");
