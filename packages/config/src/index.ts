import "#/env";
import { configSchema } from "#/schema";

export { configSchema } from "#/schema";

export const config = configSchema.parse(process.env);
