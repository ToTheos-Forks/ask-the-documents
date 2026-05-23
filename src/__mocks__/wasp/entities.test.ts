import { Document } from './entities';

describe('Document type', () => {
  it('should create a valid Document object', () => {
    const doc: Document = {
      id: '1',
      title: 'Test Document',
      content: 'Test content',
      url: 'http://example.com/doc',
      createdAt: new Date('2024-01-01'),
      updatedAt: new Date('2024-01-02'),
    };

    expect(doc.id).toBe('1');
    expect(doc.title).toBe('Test Document');
    expect(doc.content).toBe('Test content');
    expect(doc.url).toBe('http://example.com/doc');
    expect(doc.createdAt).toBeInstanceOf(Date);
    expect(doc.updatedAt).toBeInstanceOf(Date);
  });

  it('should have all required properties', () => {
    const doc: Document = {
      id: 'test-id',
      title: 'Title',
      content: 'Content',
      url: 'http://example.com',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    expect(doc).toHaveProperty('id');
    expect(doc).toHaveProperty('title');
    expect(doc).toHaveProperty('content');
    expect(doc).toHaveProperty('url');
    expect(doc).toHaveProperty('createdAt');
    expect(doc).toHaveProperty('updatedAt');
  });

  it('should allow different values for each property', () => {
    const doc1: Document = {
      id: 'id1',
      title: 'First',
      content: 'Content 1',
      url: 'http://example.com/1',
      createdAt: new Date('2023-01-01'),
      updatedAt: new Date('2023-01-01'),
    };

    const doc2: Document = {
      id: 'id2',
      title: 'Second',
      content: 'Content 2',
      url: 'http://example.com/2',
      createdAt: new Date('2023-06-01'),
      updatedAt: new Date('2023-06-02'),
    };

    expect(doc1.id).not.toBe(doc2.id);
    expect(doc1.title).not.toBe(doc2.title);
    expect(doc1.content).not.toBe(doc2.content);
    expect(doc1.url).not.toBe(doc2.url);
  });
});
