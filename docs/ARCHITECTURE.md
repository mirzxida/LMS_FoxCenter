# Архитектура и Бизнес-Логика LMS/ERP Fox Center

Система комплексной автоматизации офлайн-центра обучения: расписание, посещаемость, начисление заработной платы учителям, учет домашних заданий и геймификация с внутренним магазином наград («Foxes»).

---

## 1. Схема Базы Данных (Entity-Relationship Diagram)

```mermaid
erDiagram
    users ||--o| teacher_profiles : "1:1 profile"
    users ||--o| students : "1:1 profile"
    users ||--o| parents : "1:1 profile"
    users ||--o{ parent_student_relations : "parents"
    users ||--o{ parent_student_relations : "students"

    courses ||--o{ groups : "has"
    courses ||--o{ group_members : "enforces uniqueness"
    groups ||--o{ group_members : "contains"
    students ||--o{ group_members : "enrolled in"

    branches ||--o{ classrooms : "houses"
    branches ||--o{ lessons : "located at"
    classrooms ||--o{ lessons : "hosted in"
    teacher_profiles ||--o{ lessons : "conducted by"
    groups ||--o{ lessons : "attends"

    lessons ||--o{ lesson_attendances : "tracks"
    students ||--o{ lesson_attendances : "attendance & foxes"

    lessons ||--o{ homework_submissions : "assigns"
    students ||--o{ homework_submissions : "submits"

    store_items ||--o{ store_orders : "purchased item"
    students ||--o{ store_orders : "buyer"
    users ||--o{ store_orders : "curator fulfiller"

    students ||--o{ foxes_ledger : "audit transactions"

    users {
        uuid id PK
        varchar email UK
        varchar password_hash
        user_role role
        varchar phone
        varchar avatar_url
    }

    teacher_profiles {
        uuid id PK
        uuid user_id FK,UK
        varchar full_name
        decimal rate_per_lesson
        boolean is_active
    }

    students {
        uuid id PK
        uuid user_id FK,UK
        varchar full_name
        date dob
        integer grade_level
        varchar contact_student
        student_status status
        payment_status payment_status
        integer foxes_balance
        integer foxes_held
    }

    groups {
        uuid id PK
        varchar name
        integer grade_level
        uuid course_id FK
        boolean is_active
    }

    group_members {
        uuid id PK
        uuid group_id FK
        uuid student_id FK
        uuid course_id FK
    }

    branches {
        uuid id PK
        varchar name UK
        varchar address
        varchar phone
        boolean is_active
    }

    classrooms {
        uuid id PK
        uuid branch_id FK
        varchar name
        integer capacity
        boolean is_active
    }

    lessons {
        uuid id PK
        timestamptz datetime
        integer duration_minutes
        uuid branch_id FK
        uuid classroom_id FK
        uuid teacher_id FK
        uuid group_id FK
        lesson_status status
        boolean unlocked_by_admin
        timestamptz unlock_expires_at
        timestamptz deadline_at
        decimal accrued_salary
        varchar topic
        text homework_text
    }

    lesson_attendances {
        uuid id PK
        uuid lesson_id FK
        uuid student_id FK
        boolean is_present
        integer score_foxes
        text teacher_comment
    }

    store_items {
        uuid id PK
        varchar title
        integer price_foxes
        integer stock_quantity
        boolean is_active
    }

    store_orders {
        uuid id PK
        uuid student_id FK
        uuid item_id FK
        integer price_foxes_snapshot
        order_status status
        uuid curator_user_id FK
    }
```

---

## 2. Глубокий Анализ Ключевых Бизнес-Правил

### Бизнес-Правило №1: Жизненный цикл урока и разблокировка Администратором

```mermaid
stateDiagram-v2
    [*] --> Planned : Администратор создает урок
    Planned --> Draft : Учитель вносит данные и жмет "Сохранить"
    Planned --> Expired : Наступил дедлайн (23:59) без изменений
    Draft --> Expired : Наступил дедлайн (23:59) без отправки
    Draft --> Draft : Учитель обновляет черновик
    Draft --> Conducted : Учитель нажимает "Отправить"
    Planned --> Conducted : Учитель заполняет форму сразу и жмет "Отправить"
    Expired --> Draft : Администратор нажимает "Разблокировать" (+24h)
    Conducted --> [*] : Урок зафиксирован, ЗП и FX начислены
```

#### Детали реализации:
1. **Состояния урока**:
   - `planned`: Запланирован в расписании. Доступен для просмотра учителю, ученикам и родителям.
   - `draft`: Учитель начал заполнение, нажал кнопку «Сохранить». Позволяет вернуться к заполнению позже.
   - `conducted`: Учитель нажал кнопку «Отправить». **Финальный неизменяемый статус**.
     - Автоматически начисляет валюту `score_foxes` каждому студенту с флагом `is_present = true`.
     - Фиксирует начисление зарплаты учителю по ставке `rate_per_lesson` (сохраняется в `accrued_salary`).
   - `expired`: Если урок не был переведен в `conducted` до установленного дедлайна (по умолчанию 23:59 дня урока), форма блокируется в Read-Only.
2. **Разблокировка администратором**:
   - Админ нажимает кнопку **«Разблокировать урок»**.
   - Поле `unlocked_by_admin` устанавливается в `true`, а `unlock_expires_at` получает значение `NOW() + INTERVAL '24 HOURS'`.
   - Статус переходит обратно в `draft`, давая учителю ровно 24 часа на завершение отчета.
3. **Форма заполнения урока (Mobile-First для учителя)**:
   - Список учеников формируется из `group_members`.
   - По умолчанию чекбокс `is_present` = `false`.
   - Поля `score_foxes` и `teacher_comment` **строго заблокированы** (disabled), если `is_present == false`. При установке чекбокса поля становятся активными.
   - 3 кнопки управления:
     - **«Сброс»**: очищает внесенные поля с подтверждением (Confirm Modal).
     - **«Сохранить»**: сохраняет состояние формы, статус -> `draft`.
     - **«Отправить»**: валидирует обязательные поля (`topic`, `homework_text`), переводит статус в `conducted`, инициирует транзакцию начислений.

---

### Бизнес-Правило №2: Ограничения групп и Dual-Listbox у Куратора

#### Детали реализации:
1. **Жесткое ограничение целостности**:
   - Студент может состоять **только в одной группе** в рамках одного предмета/курса.
   - Обеспечивается композитным ограничением на уровне БД: `UNIQUE (student_id, course_id)` в таблице `group_members`.
2. **Интерфейс распределения (Dual Listbox UI)**:
   - При выборе или создании группы определенного курса и класса (например, *«Математика, 5 класс»*):
   - **Левый список («Доступные студенты»)**:
     - Фильтр `Students.grade_level == Selected_Group.grade_level` (например, 5 класс).
     - Фильтр `Students.status == 'active'`.
     - Фильтр отсутствия в других группах этого же курса:
       ```sql
       WHERE s.grade_level = 5 
         AND s.status = 'active'
         AND s.id NOT IN (
             SELECT gm.student_id 
             FROM group_members gm 
             WHERE gm.course_id = :current_course_id 
               AND gm.group_id != :current_group_id
         )
       ```
   - **Правый список («Студенты в группе»)**: текущие члены группы.
   - Перемещение между списками в один клик с мгновенной валидацией.

---

### Бизнес-Правило №3: Транзакционная модель Магазина наград («Foxes Store»)

```mermaid
sequenceDiagram
    autonumber
    actor Student as Студент
    participant Client as Магазин (UI)
    participant Server as Бэкенд / Транзакция
    participant DB as База Данных
    actor Curator as Куратор

    Student->>Client: Нажимает "Купить" (Товар X за P монет)
    Client->>Server: POST /api/store/order { item_id }
    Note over Server,DB: Атомарная DB-транзакция
    Server->>DB: Проверка: (foxes_balance - foxes_held) >= P И stock_quantity > 0
    Server->>DB: UPDATE students SET foxes_held = foxes_held + P
    Server->>DB: INSERT INTO store_orders (status = 'pending', price_snapshot = P)
    Server->>DB: INSERT INTO foxes_ledger (type = 'store_hold', amount = -P)
    Server-->>Client: Заказ создан (Статус: pending, монеты в холде)

    alt Куратор нажимает "Выдать"
        Curator->>Server: POST /api/store/orders/{id}/complete
        Server->>DB: UPDATE store_orders SET status = 'completed'
        Server->>DB: UPDATE store_items SET stock_quantity = stock_quantity - 1
        Server->>DB: UPDATE students SET foxes_balance = foxes_balance - P, foxes_held = foxes_held - P
        Server->>DB: INSERT INTO foxes_ledger (type = 'store_charge', amount = -P)
        Server-->>Curator: Товар успешно выдан
    else Куратор / Студент нажимает "Отмена"
        Curator->>Server: POST /api/store/orders/{id}/cancel
        Server->>DB: UPDATE store_orders SET status = 'canceled'
        Server->>DB: UPDATE students SET foxes_held = foxes_held - P (Разморозка)
        Server->>DB: INSERT INTO foxes_ledger (type = 'store_refund', amount = +P)
        Server-->>Curator: Заказ отменен, средства разморожены
    end
```

#### Детали реализации:
1. **Защита от двойного списания (Hold-механика)**:
   - Баланс разделен на `foxes_balance` (общий) и `foxes_held` (замороженный).
   - Доступный баланс: `available = foxes_balance - foxes_held`.
   - При оформлении заказа в статусе `pending` монеты замораживаются (`foxes_held += price`), но окончательно не списываются со счета до физического получения товара.
2. **Выдача товара («Выдать»)**:
   - Статус заказа -> `completed`.
   - Товар физически списывается со склада (`stock_quantity -= 1`).
   - Баланс окончательно списывается: `foxes_balance -= price`, `foxes_held -= price`.
3. **Отмена заказа («Отмена»)**:
   - Статус заказа -> `canceled`.
   - Холд снимается: `foxes_held -= price`. Доступный баланс восстанавливается мгновенно. Склад не уменьшается.

---

## 3. Архитектурная матрица ролей и UI/UX

| Роль | Основной Viewport | Ключевые функции | Критические UI компоненты |
| :--- | :--- | :--- | :--- |
| **Admin** | Desktop-First | Управление учителями (soft-delete), расписанием (детект накладок, чекбокс "Игнорировать конфликт"), разблокировка дедлайнов (+24h), расчет ЗП и экспорт CSV/XLSX | Таблица расписания с валидатором конфликтов, DatePicker + фильтры ЗП, экспорт в Excel/CSV |
| **Curator** | Desktop-First | CRM студентов со светофором оплаты (зеленый/желтый/красный), формирование групп, каталог товаров и выдача заказов магазина | **Dual-Listbox UI** с автофильтром по grade_level, Канбан/Таблица заказов магазина с кнопками «Выдать» / «Отмена» |
| **Teacher** | Mobile-First | Дашборд ближайших уроков, счетчик ЗП за месяц, заполнение формы урока (посещаемость, темы, ДЗ, оценка монетами) | Форма урока с зависимыми полями (активны только при `is_present = true`), кнопки «Сброс», «Сохранить» (draft), «Отправить» (conducted) |
| **Parent** | Mobile-First | Контроль успеваемости (Read-Only), переключение между детьми (Tabs), статус оплаты (светофор), баланс FX, дневник посещаемости, трекинг статусов ДЗ | Переключатель детей (Tabs), карточки уроков в виде таймлайна/дневника, бейджи статусов ДЗ |
| **Student** | Mobile-First | Расписание, блок «Требует внимания» (дедлайны ДЗ), отправка ДЗ (текст/файл), анимированный баланс FX, каталог магазина наград | Крупный счетчик Foxes с анимацией пополнения, карточки товаров магазина с кнопкой покупки и статусом наличия, форма сдачи ДЗ |

---

## 4. Дизайн-система (Fox Tokens)

- **Primary Brand Color**: Deep Purple `#7C3AED` (Tailwind `violet-600` / `violet-700`).
- **Accent / CTA**: Energetic Fox Orange `#F97316` (Tailwind `orange-500` / `amber-500`).
- **Neutrals**:
  - Background Light: Warm Cream / Beige `#FDFBF7` or Slate `#F8FAFC`.
  - Cards: Pure White `#FFFFFF` with border `border-slate-100` and soft shadow `shadow-sm hover:shadow-md`.
  - Text Primary: `#0F172A` (Slate 900), Text Secondary: `#64748B` (Slate 500).
- **Border Radius**: 8px (`rounded-lg`) до 12px (`rounded-xl`).
- **Валюта «Foxes»**: Золотая монета с отпечатком лапки лисы / силуэтом или бейдж `FX` в градиенте `#F59E0B` -> `#D97706`.
- **Empty States**: Иллюстрации маскота Фокси (спящий лис, лис с картой, лис с сундуком).
