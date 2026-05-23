import { useAuth, logout, googleSignInUrl } from './waspClientAuth';

describe('waspClientAuth mocks', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('useAuth', () => {
    it('should be a jest mock function', () => {
      expect(useAuth).toBeDefined();
      expect(typeof useAuth).toBe('function');
    });

    it('should be mockable with mockReturnValue', () => {
      const mockAuthData = { user: { id: 1, name: 'Test' }, isAuthenticated: true };
      useAuth.mockReturnValue(mockAuthData);
      expect(useAuth()).toEqual(mockAuthData);
    });

    it('should be mockable with mockImplementation', () => {
      useAuth.mockImplementation((arg) => ({ arg }));
      expect(useAuth('test')).toEqual({ arg: 'test' });
    });
  });

  describe('logout', () => {
    it('should be a jest mock function', () => {
      expect(logout).toBeDefined();
      expect(typeof logout).toBe('function');
    });

    it('should be mockable with mockReturnValue', () => {
      logout.mockReturnValue(true);
      expect(logout()).toBe(true);
    });

    it('should be mockable with mockImplementation', () => {
      logout.mockImplementation(() => 'logged out');
      expect(logout()).toBe('logged out');
    });
  });

  describe('googleSignInUrl', () => {
    it('should be defined', () => {
      expect(googleSignInUrl).toBeDefined();
    });

    it('should be a string', () => {
      expect(typeof googleSignInUrl).toBe('string');
    });

    it('should have the expected value', () => {
      expect(googleSignInUrl).toBe('https://example.com/auth/google');
    });
  });
});
