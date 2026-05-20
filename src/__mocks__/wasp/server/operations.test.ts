// Unit tests for operations module type exports
// Note: TypeScript types are erased at runtime, so we test the module structure

import * as operations from './operations';

describe('operations module', () => {
  it('should be a valid module', () => {
    expect(operations).toBeDefined();
  });

  it('should export type aliases as undefined at runtime (types are erased)', () => {
    // TypeScript type aliases don't exist at runtime
    // This test documents that behavior
    expect(typeof operations.EmbedDocument).toBe('undefined');
    expect(typeof operations.SearchDocuments).toBe('undefined');
    expect(typeof operations.AskDocuments).toBe('undefined');
    expect(typeof operations.DeleteDocument).toBe('undefined');
    expect(typeof operations.DeleteAllDocuments).toBe('undefined');
    expect(typeof operations.GetScrapeCandidates).toBe('undefined');
    expect(typeof operations.GetDocuments).toBe('undefined');
  });
});
