import { pgTable, uuid, varchar, integer, date, timestamp, text, pgEnum } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

export const companyEnum = pgEnum('company', ['Alpha', 'Bravo', 'Charlie', 'Delta', 'CS']);
export const leaveStatusEnum = pgEnum('leave_status', ['Active', 'On Leave']);

export const individuals = pgTable('individuals', {
  id: uuid('id').defaultRandom().primaryKey(),
  serialNumber: varchar('serial_number', { length: 255 }).notNull().unique(),
  enrollmentNumber: varchar('enrollment_number', { length: 255 }).notNull().unique(),
  rank: varchar('rank', { length: 255 }).notNull(),
  fullName: varchar('full_name', { length: 255 }).notNull(),
  company: companyEnum('company').notNull(),
  workingTenureDays: integer('working_tenure_days').default(0).notNull(),
  leaveStatus: leaveStatusEnum('leave_status').default('Active').notNull(),
  leaveStartDate: date('leave_start_date'),
  leaveEndDate: date('leave_end_date'),
  totalLeaveDays: integer('total_leave_days').default(0).notNull(),
  lastTenureCalculationDate: date('last_tenure_calculation_date'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const leaveExtensions = pgTable('leave_extensions', {
  id: uuid('id').defaultRandom().primaryKey(),
  individualId: uuid('individual_id').notNull().references(() => individuals.id, { onDelete: 'cascade' }),
  originalEndDate: date('original_end_date').notNull(),
  newEndDate: date('new_end_date').notNull(),
  extensionComment: text('extension_comment'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const systemSettings = pgTable('system_settings', {
  id: uuid('id').defaultRandom().primaryKey(),
  key: varchar('key', { length: 255 }).notNull().unique(),
  value: text('value'),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const individualsRelations = relations(individuals, ({ many }) => ({
  leaveExtensions: many(leaveExtensions),
}));

export const leaveExtensionsRelations = relations(leaveExtensions, ({ one }) => ({
  individual: one(individuals, {
    fields: [leaveExtensions.individualId],
    references: [individuals.id],
  }),
}));

