// Manual mock for wasp/server/auth
jest.mock('wasp/server/auth', () => ({
  defineUserSignupFields: jest.fn((fields: any) => fields),
}), { virtual: true });

import { fields, getConfig } from './google';

describe('Google Auth', () => {
  describe('fields', () => {
    it('should extract email from profile data', () => {
      const mockData = {
        profile: {
          email: 'test@example.com',
        },
      };

      const result = fields.email(mockData);

      expect(result).toBe('test@example.com');
    });

    it('should handle undefined email gracefully', () => {
      const mockData = {
        profile: {
          email: undefined,
        },
      };

      const result = fields.email(mockData);

      expect(result).toBeUndefined();
    });

    it('should handle missing profile gracefully', () => {
      const mockData = {} as any;

      expect(() => fields.email(mockData)).toThrow();
    });
  });

  describe('getConfig', () => {
    it('should return config with scopes array', () => {
      const config = getConfig();

      expect(config).toHaveProperty('scopes');
      expect(Array.isArray(config.scopes)).toBe(true);
    });

    it('should return config with profile and email scopes', () => {
      const config = getConfig();

      expect(config.scopes).toEqual(['profile', 'email']);
    });

    it('should return consistent config on multiple calls', () => {
      const config1 = getConfig();
      const config2 = getConfig();

      expect(config1).toEqual(config2);
    });
  });
});
