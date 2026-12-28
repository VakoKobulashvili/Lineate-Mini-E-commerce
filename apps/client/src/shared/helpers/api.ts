import type { AppType } from "@app/api/rpc";
import { config } from "@repo/config/client";
import { hc } from "hono/client";

export const api = hc<AppType>(`${config.API_URL}/api/v1`);
