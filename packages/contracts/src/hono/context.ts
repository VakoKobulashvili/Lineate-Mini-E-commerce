import type { Context, Env } from "hono";

export type JsonContext<T, E extends Env = Env> = Context<
  E,
  string,
  {
    in: { json: T };
    out: { json: T };
  }
>;

export type ParamContext<T, E extends Env = Env> = Context<
  E,
  string,
  {
    in: { param: T };
    out: { param: T };
  }
>;
