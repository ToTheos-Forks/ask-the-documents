import MainCssMock from './MainCssMock';

describe('MainCssMock', () => {
  it('should export an empty object', () => {
    expect(MainCssMock).toEqual({});
  });

  it('should be an object', () => {
    expect(typeof MainCssMock).toBe('object');
  });

  it('should not be null', () => {
    expect(MainCssMock).not.toBeNull();
  });

  it('should not be undefined', () => {
    expect(MainCssMock).not.toBeUndefined();
  });

  it('should have no own properties', () => {
    expect(Object.keys(MainCssMock).length).toBe(0);
  });
});
