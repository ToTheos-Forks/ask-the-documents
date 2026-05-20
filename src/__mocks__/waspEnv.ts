import { z } from "zod";

export const defineEnvValidationSchema = <T extends z.ZodType>(schema: T) => {
  return {
    parse: (env: unknown) => schema.parse(env),
  };
};
