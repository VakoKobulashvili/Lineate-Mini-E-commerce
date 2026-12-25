import type { AnyPgColumn } from "drizzle-orm/pg-core";

export type TableWithId = {
  id: AnyPgColumn;
};

export type ForeignKeyActions =
  | "cascade"
  | "no action"
  | "restrict"
  | "set default"
  | "set null";
