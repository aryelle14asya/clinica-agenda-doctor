// Importa helpers do Drizzle ORM para definir tabelas, enums e relações
import { relations } from "drizzle-orm";
import {
  integer,
  pgEnum,
  pgTable,
  text,
  time,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

// ---------------- USERS ----------------

// Tabela de usuários do sistema
export const usersTable = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(), // ID único do usuário
});

// Relação: um usuário pode estar vinculado a várias clínicas (via tabela pivô usersToClinics)
export const usersTableRelations = relations(usersTable, ({ many }) => ({
  usersToClinics: many(usersToClinicsTable),
}));

// ---------------- CLINICS ----------------

// Tabela de clínicas
export const clinicsTable = pgTable("clinics", {
  id: uuid("id").defaultRandom().primaryKey(), // ID único da clínica
  name: text("name").notNull(), // Nome da clínica
  createdAt: timestamp("created_at").defaultNow().notNull(), // Data de criação
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => new Date()), // Última atualização
});

// ---------------- USERS_TO_CLINICS (pivô N:N) ----------------

// Tabela pivô que mapeia a relação N:N entre usuários e clínicas
export const usersToClinicsTable = pgTable("users_to_clinics", {
  userId: uuid("user_id")
    .notNull()
    .references(() => usersTable.id), // FK para usuário
  clinicId: uuid("clinic_id")
    .notNull()
    .references(() => clinicsTable.id), // FK para clínica
  createdAt: timestamp("created_at").defaultNow().notNull(), // Data de criação do vínculo
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => new Date()), // Última atualização
});

// Relações da tabela pivô: liga usuário <-> clínica
export const usersToClinicsTableRelations = relations(
  usersToClinicsTable,
  ({ one }) => ({
    user: one(usersTable, {
      fields: [usersToClinicsTable.userId],
      references: [usersTable.id],
    }),
    clinic: one(clinicsTable, {
      fields: [usersToClinicsTable.clinicId],
      references: [clinicsTable.id],
    }),
  }),
);

// Relações da tabela de clínicas
export const clinicsTableRelations = relations(clinicsTable, ({ many }) => ({
  doctors: many(doctorsTable), // uma clínica tem muitos médicos
  patients: many(patientsTable), // uma clínica tem muitos pacientes
  appointments: many(appointmentsTable), // uma clínica tem muitas consultas
  usersToClinics: many(usersToClinicsTable), // relação com usuários via pivô
}));

// ---------------- DOCTORS ----------------

// Tabela de médicos/dentistas
export const doctorsTable = pgTable("doctors", {
  id: uuid("id").defaultRandom().primaryKey(),
  clinicId: uuid("clinic_id")
    .notNull()
    .references(() => clinicsTable.id, { onDelete: "cascade" }), // FK para clínica
  name: text("name").notNull(), // Nome do médico
  avatarImageUrl: text("avatar_image_url"), // Foto de perfil
  // Dias da semana disponíveis para atendimento
  // 1 - Monday, 2 - Tuesday, ... 0 - Sunday
  availableFromWeekDay: integer("available_from_week_day").notNull(),
  availableToWeekDay: integer("available_to_week_day").notNull(),
  // Horários de atendimento
  availableFromTime: time("available_from_time").notNull(),
  availableToTime: time("available_to_time").notNull(),
  specialty: text("specialty").notNull(), // Especialidade do médico
  appointmentPriceInCents: integer("appointment_price_in_cents").notNull(), // Preço da consulta em centavos
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => new Date()),
});

// Relações do médico
export const doctorsTableRelations = relations(
  doctorsTable,
  ({ many, one }) => ({
    clinic: one(clinicsTable, {
      fields: [doctorsTable.clinicId],
      references: [clinicsTable.id],
    }), // cada médico pertence a uma clínica
    appointments: many(appointmentsTable), // um médico pode ter várias consultas
  }),
);

// ---------------- PATIENTS ----------------

// Enum para sexo do paciente
export const patientSexEnum = pgEnum("patient_sex", ["male", "female"]);

// Tabela de pacientes
export const patientsTable = pgTable("patients", {
  id: uuid("id").defaultRandom().primaryKey(),
  clinicId: uuid("clinic_id")
    .notNull()
    .references(() => clinicsTable.id, { onDelete: "cascade" }), // paciente pertence a uma clínica
  name: text("name").notNull(),
  phoneNumber: text("phone_number").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  sex: patientSexEnum("sex").notNull(), // sexo do paciente
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => new Date()),
});

// Relações do paciente
export const patientsTableRelations = relations(
  patientsTable,
  ({ one, many }) => ({
    clinic: one(clinicsTable, {
      fields: [patientsTable.clinicId],
      references: [clinicsTable.id],
    }), // cada paciente pertence a uma clínica
    appointments: many(appointmentsTable), // paciente pode ter várias consultas
  }),
);

// ---------------- APPOINTMENTS ----------------

// Tabela de consultas/agendamentos
export const appointmentsTable = pgTable("appointments", {
  id: uuid("id").defaultRandom().primaryKey(),
  date: timestamp("date").notNull(), // data/hora da consulta
  clinicId: uuid("clinic_id")
    .notNull()
    .references(() => clinicsTable.id, { onDelete: "cascade" }), // FK clínica
  patientId: uuid("patient_id")
    .notNull()
    .references(() => patientsTable.id, { onDelete: "cascade" }), // FK paciente
  doctorId: uuid("doctor_id")
    .notNull()
    .references(() => doctorsTable.id, { onDelete: "cascade" }), // FK médico
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => new Date()),
});

// Relações da consulta
export const appointmentsTableRelations = relations(
  appointmentsTable,
  ({ one }) => ({
    clinic: one(clinicsTable, {
      fields: [appointmentsTable.clinicId],
      references: [clinicsTable.id],
    }),
    patient: one(patientsTable, {
      fields: [appointmentsTable.patientId],
      references: [patientsTable.id],
    }),
    doctor: one(doctorsTable, {
      fields: [appointmentsTable.doctorId],
      references: [doctorsTable.id],
    }),
  }),
);
