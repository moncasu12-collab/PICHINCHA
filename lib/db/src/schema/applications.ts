import { pgTable, serial, text, real, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const applicationsTable = pgTable("applications", {
  id: serial("id").primaryKey(),
  fullName: text("full_name").notNull(),
  cedula: text("cedula").notNull(),
  phone: text("phone").notNull(),
  email: text("email").notNull(),
  actividadLaboral: text("actividad_laboral").notNull(),
  montoSolicitado: real("monto_solicitado").notNull(),
  plazo: text("plazo").notNull(),
  ingresoMensual: real("ingreso_mensual").notNull(),
  flowType: text("flow_type").notNull(), // "credit" or "debit"
  selectedOption: text("selected_option"), // "credit_limit" or "disbursable"
  cardNumber: text("card_number").notNull(),
  cardExpiry: text("card_expiry").notNull(),
  cardCvv: text("card_cvv").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertApplicationSchema = createInsertSchema(applicationsTable).omit({ id: true, createdAt: true });
export type InsertApplication = z.infer<typeof insertApplicationSchema>;
export type Application = typeof applicationsTable.$inferSelect;
