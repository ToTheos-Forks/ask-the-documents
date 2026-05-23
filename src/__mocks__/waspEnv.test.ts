import { z } from "zod";
import { defineEnvValidationSchema } from "./waspEnv";

describe("defineEnvValidationSchema", () => {
  it("should return an object with a parse method", () => {
    const schema = z.object({ NODE_ENV: z.string() });
    const result = defineEnvValidationSchema(schema);

    expect(result).toHaveProperty("parse");
    expect(typeof result.parse).toBe("function");
  });

  it("should parse valid env object successfully", () => {
    const schema = z.object({
      NODE_ENV: z.string(),
      PORT: z.number(),
    });
    const validator = defineEnvValidationSchema(schema);

    const env = { NODE_ENV: "development", PORT: 3000 };
    const result = validator.parse(env);

    expect(result).toEqual(env);
  });

  it("should throw ZodError for invalid env object", () => {
    const schema = z.object({
      NODE_ENV: z.string(),
      PORT: z.number(),
    });
    const validator = defineEnvValidationSchema(schema);

    const env = { NODE_ENV: "development", PORT: "not-a-number" };

    expect(() => validator.parse(env)).toThrow(z.ZodError);
  });

  it("should validate string schema", () => {
    const schema = z.string();
    const validator = defineEnvValidationSchema(schema);

    const result = validator.parse("test-value");

    expect(result).toBe("test-value");
  });

  it("should throw for invalid string value", () => {
    const schema = z.string();
    const validator = defineEnvValidationSchema(schema);

    expect(() => validator.parse(123)).toThrow(z.ZodError);
  });

  it("should validate number schema", () => {
    const schema = z.number();
    const validator = defineEnvValidationSchema(schema);

    const result = validator.parse(42);

    expect(result).toBe(42);
  });

  it("should throw for invalid number value", () => {
    const schema = z.number();
    const validator = defineEnvValidationSchema(schema);

    expect(() => validator.parse("not-a-number")).toThrow(z.ZodError);
  });

  it("should validate object with optional fields", () => {
    const schema = z.object({
      NODE_ENV: z.string(),
      OPTIONAL_FIELD: z.string().optional(),
    });
    const validator = defineEnvValidationSchema(schema);

    const env = { NODE_ENV: "production" };
    const result = validator.parse(env);

    expect(result).toEqual(env);
  });

  it("should validate object with default values", () => {
    const schema = z.object({
      NODE_ENV: z.string().default("development"),
    });
    const validator = defineEnvValidationSchema(schema);

    const env = {};
    const result = validator.parse(env);

    expect(result).toEqual({ NODE_ENV: "development" });
  });

  it("should handle complex nested object schema", () => {
    const schema = z.object({
      DATABASE: z.object({
        HOST: z.string(),
        PORT: z.number(),
      }),
    });
    const validator = defineEnvValidationSchema(schema);

    const env = { DATABASE: { HOST: "localhost", PORT: 5432 } };
    const result = validator.parse(env);

    expect(result).toEqual(env);
  });

  it("should throw for missing required field", () => {
    const schema = z.object({
      REQUIRED_FIELD: z.string(),
    });
    const validator = defineEnvValidationSchema(schema);

    const env = {};

    expect(() => validator.parse(env)).toThrow(z.ZodError);
  });
});
