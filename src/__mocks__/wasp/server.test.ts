import { prisma, HttpError, env } from './server';

describe('wasp/server mocks', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('prisma', () => {
    it('should have $queryRaw as a jest mock function', () => {
      expect(prisma.$queryRaw).toBeDefined();
      expect(typeof prisma.$queryRaw).toBe('function');
    });

    it('should be mockable with mockImplementation', () => {
      const mockResult = { id: 1, name: 'test' };
      prisma.$queryRaw.mockResolvedValue(mockResult);

      return expect(prisma.$queryRaw('SELECT * FROM test')).resolves.toEqual(mockResult);
    });

    it('should track calls to $queryRaw', () => {
      prisma.$queryRaw.mockResolvedValue(undefined);
      const query = 'SELECT * FROM users WHERE id = $1';
      const params = [1];

      prisma.$queryRaw(query, params);

      expect(prisma.$queryRaw).toHaveBeenCalledTimes(1);
      expect(prisma.$queryRaw).toHaveBeenCalledWith(query, params);
    });
  });

  describe('HttpError', () => {
    it('should create an instance with status and message', () => {
      const error = new HttpError(404, 'Not found');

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

    it('should be throwable', () => {
      const throwError = () => {
        throw new HttpError(403, 'Forbidden');
      };

      expect(throwError).toThrow(HttpError);
      expect(throwError).toThrow('Forbidden');
    });
  });

  describe('env', () => {
    it('should have OPENAI_API_KEY defined', () => {
      expect(env.OPENAI_API_KEY).toBeDefined();
    });

    it('should have OPENAI_API_KEY set to test-api-key', () => {
      expect(env.OPENAI_API_KEY).toBe('test-api-key');
    });

    it('should be an object with expected properties', () => {
      expect(env).toEqual({
        OPENAI_API_KEY: 'test-api-key',
      });
    });
  });
});
