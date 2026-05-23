import { prisma, HttpError, env } from './index';

describe('wasp/server mocks', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('prisma', () => {
    it('should have $queryRaw as a jest mock function', () => {
      expect(prisma.$queryRaw).toBeDefined();
      expect(typeof prisma.$queryRaw).toBe('function');
    });

    it('should be mockable and track calls', () => {
      prisma.$queryRaw.mockResolvedValue({ id: 1, name: 'test' });
      const result = prisma.$queryRaw('SELECT * FROM users');
      expect(result).resolves.toEqual({ id: 1, name: 'test' });
      expect(prisma.$queryRaw).toHaveBeenCalledWith('SELECT * FROM users');
    });
  });

  describe('HttpError', () => {
    it('should create an instance with status and message', () => {
      const error = new HttpError(404, 'Not found');
      expect(error).toBeInstanceOf(HttpError);
      expect(error).toBeInstanceOf(Error);
      expect(error.status).toBe(404);
      expect(error.message).toBe('Not found');
    });

    it('should create an instance with 500 status', () => {
      const error = new HttpError(500, 'Internal server error');
      expect(error.status).toBe(500);
      expect(error.message).toBe('Internal server error');
    });

    it('should create an instance with 400 status', () => {
      const error = new HttpError(400, 'Bad request');
      expect(error.status).toBe(400);
      expect(error.message).toBe('Bad request');
    });
  });

  describe('env', () => {
    it('should have OPENAI_API_KEY defined', () => {
      expect(env.OPENAI_API_KEY).toBeDefined();
    });

    it('should have OPENAI_API_KEY set to test-api-key', () => {
      expect(env.OPENAI_API_KEY).toBe('test-api-key');
    });
  });
});
