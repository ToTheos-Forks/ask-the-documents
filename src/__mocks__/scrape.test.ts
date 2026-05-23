import { getContent, getLinksToScrape } from './scrape';

describe('scrape mocks', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getContent', () => {
    it('should be a jest mock function', () => {
      expect(typeof getContent).toBe('function');
      expect(jest.isMockFunction(getContent)).toBe(true);
    });

    it('should be callable with any arguments', () => {
      getContent('url', 'options');
      expect(getContent).toHaveBeenCalledWith('url', 'options');
    });

    it('should track call count', () => {
      getContent();
      getContent();
      expect(getContent).toHaveBeenCalledTimes(2);
    });

    it('should allow mock implementation', () => {
      const mockData = { title: 'Test', content: 'Hello' };
      getContent.mockReturnValue(mockData);
      expect(getContent()).toBe(mockData);
    });

    it('should allow async mock implementation', async () => {
      const mockData = { title: 'Async Test', content: 'World' };
      getContent.mockResolvedValue(mockData);
      const result = await getContent();
      expect(result).toEqual(mockData);
    });
  });

  describe('getLinksToScrape', () => {
    it('should be a jest mock function', () => {
      expect(typeof getLinksToScrape).toBe('function');
      expect(jest.isMockFunction(getLinksToScrape)).toBe(true);
    });

    it('should be callable with any arguments', () => {
      getLinksToScrape('url', { depth: 2 });
      expect(getLinksToScrape).toHaveBeenCalledWith('url', { depth: 2 });
    });

    it('should track call count', () => {
      getLinksToScrape();
      getLinksToScrape();
      getLinksToScrape();
      expect(getLinksToScrape).toHaveBeenCalledTimes(3);
    });

    it('should allow mock implementation', () => {
      const mockLinks = ['https://example.com', 'https://test.com'];
      getLinksToScrape.mockReturnValue(mockLinks);
      expect(getLinksToScrape()).toBe(mockLinks);
    });

    it('should allow async mock implementation', async () => {
      const mockLinks = ['https://async.com', 'https://mock.com'];
      getLinksToScrape.mockResolvedValue(mockLinks);
      const result = await getLinksToScrape();
      expect(result).toEqual(mockLinks);
    });
  });
});
