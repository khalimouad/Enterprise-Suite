import { pgTable, serial, text, numeric, timestamp, date, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const contractTypeEnum = pgEnum("contract_type", ["CDI", "CDD", "Stage", "Freelance"]);
export const employeeStatusEnum = pgEnum("employee_status", ["active", "inactive"]);

export const employeesTable = pgTable("employees", {
  id: serial("id").primaryKey(),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  jobTitle: text("job_title"),
  department: text("department"),
  cnie: text("cnie"),
  cnss: text("cnss"),
  contractType: contractTypeEnum("contract_type").default("CDI").notNull(),
  startDate: date("start_date"),
  phone: text("phone"),
  email: text("email"),
  salary: numeric("salary", { precision: 15, scale: 2 }),
  status: employeeStatusEnum("status").default("active").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertEmployeeSchema = createInsertSchema(employeesTable).omit({ id: true, createdAt: true, updatedAt: true });
export type Employee = typeof employeesTable.$inferSelect;
export type InsertEmployee = z.infer<typeof insertEmployeeSchema>;
