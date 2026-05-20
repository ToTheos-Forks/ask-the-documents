import css from './Main.css';

describe('Main.css', () => {
  it('should export a Record<string, string>', () => {
    expect(typeof css).toBe('object');
    expect(css).toBeDefined();
  });

  it('should be an empty object initially', () => {
    expect(Object.keys(css).length).toBe(0);
  });
});
