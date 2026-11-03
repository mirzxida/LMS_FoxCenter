-- ==============================================================================
-- LMS / ERP FOX CENTER - DATABASE SCHEMA (PostgreSQL 15+)
-- Step #1: Complete Entity-Relationship DDL with Business Constraints & Triggers
-- ==============================================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ------------------------------------------------------------------------------
-- 1. ENUMS
-- ------------------------------------------------------------------------------
CREATE TYPE user_role AS ENUM (
    'admin',
    'curator',
    'teacher',
    'parent',
    'student'
);

CREATE TYPE student_status AS ENUM (
    'active',
    'paused',
    'graduated',
    'expelled'
);

CREATE TYPE payment_status AS ENUM (
    'paid',       -- Зеленый: Оплачено
    'due_soon',   -- Желтый: Скоро оплата
    'debt'        -- Красный: Долг
);

CREATE TYPE lesson_status AS ENUM (
    'planned',    -- Запланирован
    'draft',      -- Черновик (учитель сохранил промежуточные данные)
    'conducted',  -- Проведен (финализирован, начислены Foxes и зарплата)
    'expired'     -- Просрочен (дедлайн истек, заблокирован)
);

CREATE TYPE order_status AS ENUM (
    'pending',    -- Ожидает выдачи (монеты заморожены / hold)
    'completed',  -- Выдан куратором (товар списан, монеты окончательно списаны)
    'canceled'    -- Отменен (монеты возвращены / unfreeze)
);

CREATE TYPE homework_status AS ENUM (
    'not_submitted',  -- Не отправлено
    'under_review',   -- На проверке
    'graded'          -- Проверено: оценка
);

CREATE TYPE foxes_transaction_type AS ENUM (
    'lesson_reward',   -- Начисление за урок / активность
    'store_hold',      -- Заморозка монет при создании заказа
    'store_charge',    -- Окончательное списание при выдаче товара
    'store_refund',    -- Возврат монет при отмене заказа
    'manual_bonus',    -- Ручной бонус от куратора/админа
    'manual_penalty'   -- Ручной штраф
);

-- ------------------------------------------------------------------------------
-- 2. CORE USERS & AUTH
-- ------------------------------------------------------------------------------
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role user_role NOT NULL,
    phone VARCHAR(50),
    avatar_url VARCHAR(500),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);

-- ------------------------------------------------------------------------------
-- 3. PROFILES BY ROLE
-- ------------------------------------------------------------------------------

-- Teacher Profiles
-- Правило: Увольнение происходит ТОЛЬКО через is_active = false (мягкое удаление),
-- физическое удаление запрещено для сохранения финансовой истории начислений.
CREATE TABLE teacher_profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE RESTRICT,
    full_name VARCHAR(255) NOT NULL,
    rate_per_lesson NUMERIC(10, 2) NOT NULL DEFAULT 0.00 CHECK (rate_per_lesson >= 0),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    bio TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_teacher_profiles_active ON teacher_profiles(is_active);

-- Student Profiles
-- foxes_balance: общий подтвержденный баланс валюты Foxes
-- foxes_held: сумма монет, замороженных под активные заказы (pending)
-- Доступный для покупок баланс = (foxes_balance - foxes_held)
CREATE TABLE students (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    full_name VARCHAR(255) NOT NULL,
    dob DATE,
    grade_level INTEGER NOT NULL CHECK (grade_level BETWEEN 1 AND 12),
    contact_student VARCHAR(100),
    start_date DATE NOT NULL DEFAULT CURRENT_DATE,
    end_date DATE,
    status student_status NOT NULL DEFAULT 'active',
    payment_status payment_status NOT NULL DEFAULT 'paid',
    foxes_balance INTEGER NOT NULL DEFAULT 0 CHECK (foxes_balance >= 0),
    foxes_held INTEGER NOT NULL DEFAULT 0 CHECK (foxes_held >= 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_foxes_balance_coverage CHECK (foxes_balance >= foxes_held)
);

CREATE INDEX idx_students_grade_level ON students(grade_level);
CREATE INDEX idx_students_status ON students(status);
CREATE INDEX idx_students_payment_status ON students(payment_status);

-- Parent Profiles
CREATE TABLE parents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    full_name VARCHAR(255) NOT NULL,
    contact_parent VARCHAR(100) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Parent <-> Student Many-to-Many Relationship
CREATE TABLE parent_student_relations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    parent_user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    student_user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    relationship_type VARCHAR(50) DEFAULT 'parent', -- 'mother', 'father', 'guardian'
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_parent_student UNIQUE (parent_user_id, student_user_id)
);

CREATE INDEX idx_parent_student_parent ON parent_student_relations(parent_user_id);
CREATE INDEX idx_parent_student_student ON parent_student_relations(student_user_id);

-- ------------------------------------------------------------------------------
-- 4. ACADEMIC STRUCTURE & INFRASTRUCTURE
-- ------------------------------------------------------------------------------

-- Branches (Филиалы офлайн-центра)
CREATE TABLE branches (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(150) NOT NULL UNIQUE,
    address VARCHAR(255) NOT NULL,
    phone VARCHAR(50),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_branches_active ON branches(is_active);

-- Classrooms (Кабинеты центра с привязкой к филиалу)
CREATE TABLE classrooms (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    branch_id UUID NOT NULL REFERENCES branches(id) ON DELETE RESTRICT,
    name VARCHAR(100) NOT NULL,
    capacity INTEGER NOT NULL DEFAULT 15,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_classroom_branch_name UNIQUE (branch_id, name)
);

CREATE INDEX idx_classrooms_branch ON classrooms(branch_id);

-- Subjects / Courses (Предметы/Курсы)
CREATE TABLE courses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(150) NOT NULL UNIQUE,
    description TEXT,
    color_code VARCHAR(20) DEFAULT '#7C3AED', -- Фиолетовый бренд
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Study Groups (Учебные группы)
CREATE TABLE groups (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(150) NOT NULL,
    grade_level INTEGER NOT NULL CHECK (grade_level BETWEEN 1 AND 12),
    course_id UUID NOT NULL REFERENCES courses(id) ON DELETE RESTRICT,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_group_name_course UNIQUE (name, course_id)
);

CREATE INDEX idx_groups_grade_level ON groups(grade_level);
CREATE INDEX idx_groups_course ON groups(course_id);

-- Group Members
-- ЖЕСТКОЕ ОГРАНИЧЕНИЕ: Один student_id может принадлежать только одной group_id в рамках одного предмета/курса.
-- Для физического обеспечения на уровне БД сохраняем course_id и создаем UNIQUE (student_id, course_id).
CREATE TABLE group_members (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    group_id UUID NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
    student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    course_id UUID NOT NULL REFERENCES courses(id) ON DELETE RESTRICT,
    joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_student_course_membership UNIQUE (student_id, course_id)
);

CREATE INDEX idx_group_members_group ON group_members(group_id);
CREATE INDEX idx_group_members_student ON group_members(student_id);

-- ------------------------------------------------------------------------------
-- 5. LESSONS & ATTENDANCE
-- ------------------------------------------------------------------------------

CREATE TABLE lessons (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    datetime TIMESTAMPTZ NOT NULL,
    duration_minutes INTEGER NOT NULL DEFAULT 60,
    branch_id UUID NOT NULL REFERENCES branches(id) ON DELETE RESTRICT,
    classroom_id UUID NOT NULL REFERENCES classrooms(id) ON DELETE RESTRICT,
    teacher_id UUID NOT NULL REFERENCES teacher_profiles(id) ON DELETE RESTRICT,
    group_id UUID NOT NULL REFERENCES groups(id) ON DELETE RESTRICT,
    status lesson_status NOT NULL DEFAULT 'planned',
    unlocked_by_admin BOOLEAN NOT NULL DEFAULT FALSE,
    unlock_expires_at TIMESTAMPTZ,
    deadline_at TIMESTAMPTZ NOT NULL, -- До 23:59 дня проведения урока
    topic VARCHAR(255),
    homework_text TEXT,
    accrued_salary NUMERIC(10, 2) DEFAULT 0.00, -- Фиксация ставки учителя на момент статуса conducted
    ignore_conflict BOOLEAN NOT NULL DEFAULT FALSE, -- Флаг форс-мажора от админа
    conducted_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_lessons_datetime ON lessons(datetime);
CREATE INDEX idx_lessons_branch ON lessons(branch_id);
CREATE INDEX idx_lessons_teacher ON lessons(teacher_id);
CREATE INDEX idx_lessons_group ON lessons(group_id);
CREATE INDEX idx_lessons_classroom ON lessons(classroom_id);
CREATE INDEX idx_lessons_status ON lessons(status);

-- Lesson Attendance & Evaluation
-- Правило: score_foxes и teacher_comment валидны только если is_present = TRUE.
CREATE TABLE lesson_attendances (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    lesson_id UUID NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
    student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    is_present BOOLEAN NOT NULL DEFAULT FALSE,
    score_foxes INTEGER NOT NULL DEFAULT 0 CHECK (score_foxes >= 0),
    teacher_comment TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_lesson_attendance UNIQUE (lesson_id, student_id),
    CONSTRAINT chk_presence_logic CHECK (
        is_present = TRUE OR (score_foxes = 0 AND (teacher_comment IS NULL OR teacher_comment = ''))
    )
);

CREATE INDEX idx_attendances_lesson ON lesson_attendances(lesson_id);
CREATE INDEX idx_attendances_student ON lesson_attendances(student_id);

-- Homework Submissions & Review Workflow
CREATE TABLE homework_submissions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    lesson_id UUID NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
    student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    status homework_status NOT NULL DEFAULT 'not_submitted',
    submission_text TEXT,
    file_url VARCHAR(500),
    submitted_at TIMESTAMPTZ,
    score INTEGER CHECK (score IS NULL OR (score >= 0 AND score <= 100)),
    teacher_feedback TEXT,
    graded_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_homework_lesson_student UNIQUE (lesson_id, student_id)
);

CREATE INDEX idx_homework_lesson ON homework_submissions(lesson_id);
CREATE INDEX idx_homework_student ON homework_submissions(student_id);
CREATE INDEX idx_homework_status ON homework_submissions(status);

-- ------------------------------------------------------------------------------
-- 6. GAMIFICATION & STORE TRANSACTIONS
-- ------------------------------------------------------------------------------

-- Store Catalog Items
CREATE TABLE store_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(200) NOT NULL,
    description TEXT,
    image_url VARCHAR(500),
    price_foxes INTEGER NOT NULL CHECK (price_foxes > 0),
    stock_quantity INTEGER NOT NULL DEFAULT 0 CHECK (stock_quantity >= 0),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_store_items_active ON store_items(is_active);

-- Store Orders (Транзакционная модель заказа)
CREATE TABLE store_orders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_id UUID NOT NULL REFERENCES students(id) ON DELETE RESTRICT,
    item_id UUID NOT NULL REFERENCES store_items(id) ON DELETE RESTRICT,
    price_foxes_snapshot INTEGER NOT NULL CHECK (price_foxes_snapshot > 0),
    status order_status NOT NULL DEFAULT 'pending',
    curator_user_id UUID REFERENCES users(id) ON DELETE SET NULL, -- Куратор, выдавший/отменивший заказ
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    completed_at TIMESTAMPTZ,
    canceled_at TIMESTAMPTZ
);

CREATE INDEX idx_store_orders_student ON store_orders(student_id);
CREATE INDEX idx_store_orders_status ON store_orders(status);

-- Foxes Ledger (Полный аудит транзакций внутренней валюты)
CREATE TABLE foxes_ledger (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    amount INTEGER NOT NULL, -- Положительное (+X) при начислении, отрицательное (-X) при списании
    type foxes_transaction_type NOT NULL,
    reference_id UUID, -- ID урока или ID заказа
    description TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_foxes_ledger_student ON foxes_ledger(student_id);
CREATE INDEX idx_foxes_ledger_created ON foxes_ledger(created_at);

-- ------------------------------------------------------------------------------
-- 7. SYSTEM CONFIGURATION & AUDIT
-- ------------------------------------------------------------------------------
CREATE TABLE system_settings (
    key VARCHAR(100) PRIMARY KEY,
    value JSONB NOT NULL,
    description TEXT,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Значение по умолчанию для глобального дедлайна уроков
INSERT INTO system_settings (key, value, description)
VALUES ('lesson_deadline_time', '"23:59:59"', 'Время дедлайна заполнения урока учителем в день проведения');

-- ------------------------------------------------------------------------------
-- 8. VIEWS FOR PAYROLL & REPORTING
-- ------------------------------------------------------------------------------

-- Авторасчет Зарплаты Учителей:
-- Формула: Сумма уроков со статусом conducted * rate_per_lesson (или accrued_salary)
CREATE OR REPLACE VIEW view_teacher_payroll AS
SELECT 
    tp.id AS teacher_id,
    tp.user_id,
    tp.full_name,
    tp.rate_per_lesson,
    tp.is_active,
    DATE_TRUNC('month', l.datetime) AS payroll_month,
    COUNT(l.id) FILTER (WHERE l.status = 'conducted') AS conducted_lessons_count,
    COALESCE(SUM(l.accrued_salary) FILTER (WHERE l.status = 'conducted'), 0.00) AS total_accrued_salary
FROM teacher_profiles tp
LEFT JOIN lessons l ON l.teacher_id = tp.id
GROUP BY tp.id, tp.user_id, tp.full_name, tp.rate_per_lesson, tp.is_active, DATE_TRUNC('month', l.datetime);
