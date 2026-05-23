import { prisma, HttpError, env } from './waspServer';

describe('waspServer mocks', () => {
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
      expect(prisma.$queryRaw).toHaveBeenCalledWith('SELECT * FROM users');
      expect(result).toBeDefined();
    });

    it('should support mockReturnValue', () => {
      prisma.$queryRaw.mockReturnValue('mocked result');
      expect(prisma.$queryRaw()).toBe('mocked result');
    });
  });

  describe('HttpError', () => {
    it('should create an instance with status and message', () => {
      const error = new HttpError(404, 'Not Found');
      expect(error).toBeInstanceOf(HttpError);
      expect(error.status).toBe(404);
      expect(error.message).toBe('Not Found');
    });

    it('should be an instance of Error', () => {
      const error = new HttpError(500, 'Internal Server Error');
      expect(error).toBeInstanceOf(Error);
    });

    it('should have correct name in stack trace', () => {
      const error = new HttpError(403, 'Forbidden');
      expect(error.name).toBe('Error');
    });

    it('should support different status codes', () => {
      const errors = [
        new HttpError(400, 'Bad Request'),
        new HttpError(401, 'Unauthorized'),
        new HttpError(403, 'Forbidden'),
        new HttpError(404, 'Not Found'),
        new HttpError(500, 'Internal Server Error'),
      ];
      expect(errors.map(e => e.status)).toEqual([400, 401, 403, 404, 500]);
    });
  });

  describe('env', () => {
    it('should have OPENAI_API_KEY defined', () => {
      expect(env.OPENAI_API_KEY).toBeDefined();
    });

    it('should have OPENAI_API_KEY as test-api-key', () => {
      expect(env.OPENAI_API_KEY).toBe('test-api-key');
    });

    it('should be an object with expected properties', () => {
      expect(env).toHaveProperty('OPENAI_API_KEY');
      expect(Object.keys(env)).toHaveLength(1);
    });
  });
});
