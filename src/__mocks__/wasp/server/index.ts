export const prisma = {
  $queryRaw: jest.fn(),
};

export class HttpError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export const env = {
  OPENAI_API_KEY: 'test-api-key',
};
