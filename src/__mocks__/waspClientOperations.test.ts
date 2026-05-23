import { searchDocuments } from './waspClientOperations';

describe('waspClientOperations', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('searchDocuments', () => {
    it('should be a jest mock function', () => {
      expect(typeof searchDocuments).toBe('function');
      expect(jest.isMockFunction(searchDocuments)).toBe(true);
    });

    it('should be callable with any arguments', () => {
      searchDocuments('query');
      searchDocuments('query', { limit: 10 });
      expect(searchDocuments).toHaveBeenCalledTimes(2);
    });

    it('should track calls with arguments', () => {
      searchDocuments('test-query', { filter: 'active' });
      expect(searchDocuments).toHaveBeenCalledWith('test-query', { filter: 'active' });
    });

    it('should be mockable with mockReturnValue', () => {
      const mockResult = [{ id: 1, title: 'Doc' }];
      searchDocuments.mockReturnValue(mockResult);
      expect(searchDocuments('query')).toEqual(mockResult);
    });

    it('should be mockable with mockResolvedValue for async usage', () => {
      const mockPromise = Promise.resolve([{ id: 1, title: 'Async Doc' }]);
      searchDocuments.mockResolvedValue(mockPromise);
      expect(searchDocuments('query')).resolves.toEqual([{ id: 1, title: 'Async Doc' }]);
    });

    it('should be mockable with mockImplementation', () => {
      searchDocuments.mockImplementation((q) => [`result for ${q}`]);
      expect(searchDocuments('hello')).toEqual(['result for hello']);
    });

    it('should be resettable with mockReset', () => {
      searchDocuments('initial call');
      expect(searchDocuments).toHaveBeenCalledTimes(1);
      searchDocuments.mockReset();
      expect(searchDocuments).not.toHaveBeenCalled();
    });

    it('should be restorable with mockRestore', () => {
      const originalFn = searchDocuments.getMockImplementation();
      searchDocuments.mockImplementation(() => ['mocked']);
      searchDocuments.mockRestore();
      expect(searchDocuments.getMockImplementation()).toBe(originalFn);
    });
  });
});
