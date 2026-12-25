import { timestamp, uuid } from "drizzle-orm/pg-core";
import { v7 } from "uuid";
import type { ForeignKeyActions, TableWithId } from "#/types/index";

export const primaryKey = () =>
  uuid("id")
    .notNull()
    .primaryKey()
    .$defaultFn(() => v7());

export const foreignKey = (
  columnName: string,
  referenceName: TableWithId,
  actions?: {
    onDelete?: ForeignKeyActions;
    onUpdate?: ForeignKeyActions;
  },
) =>
  uuid(columnName)
    .notNull()
    .references(() => referenceName.id, actions);

export const createdAt = () =>
  timestamp("created_at", { withTimezone: true }).notNull().defaultNow();

export const updatedAt = () =>
  timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdateFn(() => new Date());
