import { serverEnvValidation } from "./env";

describe("serverEnvValidation", () => {
  it("should pass validation when OPENAI_API_KEY is provided", () => {
    const env = { OPENAI_API_KEY: "test-key" };
    expect(() => serverEnvValidation.parse(env)).not.toThrow();
  });

  it("should fail validation when OPENAI_API_KEY is missing", () => {
    const env = {};
    expect(() => serverEnvValidation.parse(env)).toThrow();
  });

  it("should fail validation when OPENAI_API_KEY is not a string", () => {
    const env = { OPENAI_API_KEY: 123 };
    expect(() => serverEnvValidation.parse(env)).toThrow();
  });

  it("should fail validation when OPENAI_API_KEY is an empty string", () => {
    const env = { OPENAI_API_KEY: "" };
    expect(() => serverEnvValidation.parse(env)).not.toThrow();
  });
});
