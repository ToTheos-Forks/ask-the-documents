// Define mock functions at module level so they can be shared
const mockEmbeddingsCreate = jest.fn();
const mockChatCompletionsCreate = jest.fn();

// Mock all external dependencies before any imports
jest.mock("wasp/server", () => ({
  prisma: {
    $queryRaw: jest.fn(),
  },
  HttpError: class HttpError extends Error {
    constructor(public status: number, message: string) {
      super(message);
    }
  },
  env: {
    OPENAI_API_KEY: "test-api-key",
  },
}));

jest.mock("wasp/server/operations", () => ({}));
jest.mock("wasp/entities", () => ({}));
jest.mock("pgvector/utils", () => ({
  toSql: jest.fn((arr: number[]) => `[${arr.join(",")}]`),
}));

jest.mock("openai", () => {
  class OpenAI {
    embeddings = { create: mockEmbeddingsCreate };
    chat = { completions: { create: mockChatCompletionsCreate } };
    constructor(options?: { apiKey?: string }) {}
  }

  // The openai library is imported as `import openai from "openai"`
  // and then used as `new openai.OpenAI()`, so we need to export
  // an object with an OpenAI property
  return {
    __esModule: true,
    default: {
      OpenAI: OpenAI,
    },
  };
});

jest.mock("./scrape.js", () => ({
  getContent: jest.fn(),
  getLinksToScrape: jest.fn(),
}));

// Now import the functions to test
import {
  embedDocument,
  getDocuments,
  searchDocuments,
  deleteDocument,
  deleteAllDocuments,
  getScrapeCandidates,
  askDocuments,
} from "./documents";

import { prisma, HttpError } from "wasp/server";
import { toSql } from "pgvector/utils";
import { getContent, getLinksToScrape } from "./scrape.js";

const mockPrisma = prisma as jest.Mocked<typeof prisma>;
const mockToSql = toSql as jest.MockedFunction<typeof toSql>;
const mockGetContent = getContent as jest.MockedFunction<typeof getContent>;
const mockGetLinksToScrape = getLinksToScrape as jest.MockedFunction<
  typeof getLinksToScrape
>;

describe("documents", () => {
  beforeEach(() => {
    jest.clearAllMocks();

    // Default mock implementations
    mockEmbeddingsCreate.mockResolvedValue({
      data: [{ embedding: [0.1, 0.2, 0.3] }],
    } as any);
    mockToSql.mockReturnValue("[0.1,0.2,0.3]");
  });

  describe("embedDocument", () => {
    const mockContext = {
      user: { id: "user-1", email: "test@example.com" },
    };

    it("should successfully embed a document", async () => {
      mockGetContent.mockResolvedValue({
        title: "Test Document",
        markdownContent: "Test content",
      });
      mockPrisma.$queryRaw.mockResolvedValue([{ id: "doc-1" }]);

      const result = await embedDocument(
        { url: "https://example.com", selector: ".content" },
        mockContext
      );

      expect(result).toEqual({ success: true });
      expect(mockGetContent).toHaveBeenCalledWith(
        "https://example.com",
        ".content"
      );
      expect(mockEmbeddingsCreate).toHaveBeenCalledWith({
        model: "text-embedding-3-small",
        input: "Test content",
      });
      expect(mockToSql).toHaveBeenCalledWith([0.1, 0.2, 0.3]);
      expect(mockPrisma.$queryRaw).toHaveBeenCalled();
    });

    it("should embed document without selector", async () => {
      mockGetContent.mockResolvedValue({
        title: "Test Document",
        markdownContent: "Test content",
      });
      mockPrisma.$queryRaw.mockResolvedValue([{ id: "doc-1" }]);

      await embedDocument({ url: "https://example.com" }, mockContext);

      expect(mockGetContent).toHaveBeenCalledWith("https://example.com", undefined);
    });

    it("should throw 401 error when user is not authenticated", async () => {
      await expect(
        embedDocument({ url: "https://example.com" }, { user: null })
      ).rejects.toThrow(HttpError);

      await expect(
        embedDocument({ url: "https://example.com" }, { user: null })
      ).rejects.toThrow("You must be logged in to embed documents");
    });

    it("should throw 401 error when user is undefined", async () => {
      await expect(
        embedDocument({ url: "https://example.com" }, { user: undefined })
      ).rejects.toThrow(HttpError);
    });
  });

  describe("getDocuments", () => {
    const mockContext = {
      user: { id: "user-1", email: "test@example.com" },
      entities: {
        Document: {
          findMany: jest.fn(),
        },
      },
    };

    it("should return all documents", async () => {
      const mockDocuments = [
        {
          id: "doc-1",
          title: "Document 1",
          content: "Content 1",
          url: "https://example.com/1",
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: "doc-2",
          title: "Document 2",
          content: "Content 2",
          url: "https://example.com/2",
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      mockContext.entities.Document.findMany.mockResolvedValue(mockDocuments);

      const result = await getDocuments(undefined, mockContext);

      expect(result).toEqual(mockDocuments);
      expect(mockContext.entities.Document.findMany).toHaveBeenCalled();
    });

    it("should return empty array when no documents exist", async () => {
      mockContext.entities.Document.findMany.mockResolvedValue([]);

      const result = await getDocuments(undefined, mockContext);

      expect(result).toEqual([]);
    });
  });

  describe("searchDocuments", () => {
    const mockContext = {
      user: { id: "user-1", email: "test@example.com" },
    };

    it("should search documents and return results with scores", async () => {
      mockEmbeddingsCreate.mockResolvedValue({
        data: [{ embedding: [0.5, 0.6, 0.7] }],
      } as any);
      mockToSql.mockReturnValue("[0.5,0.6,0.7]");
      mockPrisma.$queryRaw.mockResolvedValue([
        {
          id: "doc-1",
          title: "Relevant Document",
          content: "Relevant content",
          score: 0.1,
          createdAt: new Date("2024-01-01"),
          updatedAt: new Date("2024-01-01"),
          url: "https://example.com/relevant",
        },
      ]);

      const result = await searchDocuments(
        { query: "test query" },
        mockContext
      );

      expect(result).toEqual([
        {
          document: {
            id: "doc-1",
            title: "Relevant Document",
            content: "Relevant content",
            url: "https://example.com/relevant",
            createdAt: expect.any(Date),
            updatedAt: expect.any(Date),
          },
          score: 0.1,
        },
      ]);
      expect(mockEmbeddingsCreate).toHaveBeenCalledWith({
        model: "text-embedding-3-small",
        input: "test query",
      });
    });

    it("should return empty array when no documents match", async () => {
      mockPrisma.$queryRaw.mockResolvedValue([]);

      const result = await searchDocuments(
        { query: "nonexistent query" },
        mockContext
      );

      expect(result).toEqual([]);
    });

    it("should throw 401 error when user is not authenticated", async () => {
      await expect(
        searchDocuments({ query: "test" }, { user: null })
      ).rejects.toThrow(HttpError);

      await expect(
        searchDocuments({ query: "test" }, { user: null })
      ).rejects.toThrow("You must be logged in to search documents");
    });

    it("should throw 401 error when user is undefined", async () => {
      await expect(
        searchDocuments({ query: "test" }, { user: undefined })
      ).rejects.toThrow(HttpError);
    });
  });

  describe("deleteDocument", () => {
    const mockContext = {
      user: { id: "user-1", email: "test@example.com" },
      entities: {
        Document: {
          delete: jest.fn(),
        },
      },
    };

    it("should delete a document by id", async () => {
      mockContext.entities.Document.delete.mockResolvedValue({});

      await deleteDocument({ id: "doc-1" }, mockContext);

      expect(mockContext.entities.Document.delete).toHaveBeenCalledWith({
        where: { id: "doc-1" },
      });
    });

    it("should throw 401 error when user is not authenticated", async () => {
      await expect(
        deleteDocument({ id: "doc-1" }, { user: null })
      ).rejects.toThrow(HttpError);

      await expect(
        deleteDocument({ id: "doc-1" }, { user: null })
      ).rejects.toThrow("You must be logged in to delete documents");
    });

    it("should throw 401 error when user is undefined", async () => {
      await expect(
        deleteDocument({ id: "doc-1" }, { user: undefined })
      ).rejects.toThrow(HttpError);
    });
  });

  describe("deleteAllDocuments", () => {
    const mockContext = {
      user: { id: "user-1", email: "test@example.com" },
      entities: {
        Document: {
          deleteMany: jest.fn(),
        },
      },
    };

    it("should delete all documents", async () => {
      mockContext.entities.Document.deleteMany.mockResolvedValue({});

      await deleteAllDocuments(undefined, mockContext);

      expect(mockContext.entities.Document.deleteMany).toHaveBeenCalled();
    });

    it("should throw 401 error when user is not authenticated", async () => {
      await expect(
        deleteAllDocuments(undefined, { user: null })
      ).rejects.toThrow(HttpError);

      await expect(
        deleteAllDocuments(undefined, { user: null })
      ).rejects.toThrow("You must be logged in to delete documents");
    });

    it("should throw 401 error when user is undefined", async () => {
      await expect(
        deleteAllDocuments(undefined, { user: undefined })
      ).rejects.toThrow(HttpError);
    });
  });

  describe("getScrapeCandidates", () => {
    it("should return links to scrape from url", async () => {
      const mockLinks = [
        "https://example.com/page1",
        "https://example.com/page2",
      ];
      mockGetLinksToScrape.mockResolvedValue(mockLinks);

      const result = await getScrapeCandidates(
        { url: "https://example.com" },
        {} as any
      );

      expect(result).toEqual(mockLinks);
      expect(mockGetLinksToScrape).toHaveBeenCalledWith("https://example.com");
    });

    it("should handle empty links array", async () => {
      mockGetLinksToScrape.mockResolvedValue([]);

      const result = await getScrapeCandidates(
        { url: "https://example.com" },
        {} as any
      );

      expect(result).toEqual([]);
    });
  });

  describe("askDocuments", () => {
    it("should answer question with sources from relevant documents", async () => {
      mockPrisma.$queryRaw.mockResolvedValue([
        {
          content: "This is relevant content from document 1",
          score: 0.2,
          url: "https://example.com/doc1",
        },
        {
          content: "This is relevant content from document 2",
          score: 0.3,
          url: "https://example.com/doc2",
        },
      ]);

      mockChatCompletionsCreate.mockResolvedValue({
        choices: [
          {
            message: {
              tool_calls: [
                {
                  type: "function",
                  function: {
                    name: "answer_with_sources",
                    arguments: JSON.stringify({
                      answer: "The answer is 42",
                      sources: [
                        {
                          part_of_text: "relevant content from document 1",
                          url: "https://example.com/doc1",
                        },
                      ],
                    }),
                  },
                },
              ],
            },
          },
        ],
      } as any);

      const result = await askDocuments({ query: "What is the answer?" });

      expect(result).toEqual({
        answer: "The answer is 42",
        sources: [
          {
            part_of_text: "relevant content from document 1",
            url: "https://example.com/doc1",
          },
        ],
      });
      expect(mockPrisma.$queryRaw).toHaveBeenCalled();
      expect(mockChatCompletionsCreate).toHaveBeenCalled();
    });

    it("should return empty sources when no documents found", async () => {
      mockPrisma.$queryRaw.mockResolvedValue([]);

      mockChatCompletionsCreate.mockResolvedValue({
        choices: [
          {
            message: {
              tool_calls: [
                {
                  type: "function",
                  function: {
                    name: "answer_with_sources",
                    arguments: JSON.stringify({
                      answer: "I don't have enough information",
                      sources: [],
                    }),
                  },
                },
              ],
            },
          },
        ],
      } as any);

      const result = await askDocuments({ query: "Unknown question" });

      expect(result.sources).toEqual([]);
    });

    it("should handle JSON parse error and return error message", async () => {
      mockPrisma.$queryRaw.mockResolvedValue([
        {
          content: "Some content",
          score: 0.5,
          url: "https://example.com/doc1",
        },
      ]);

      mockChatCompletionsCreate.mockResolvedValue({
        choices: [
          {
            message: {
              tool_calls: [
                {
                  type: "function",
                  function: {
                    name: "answer_with_sources",
                    arguments: "invalid json",
                  },
                },
              ],
            },
          },
        ],
      } as any);

      const consoleSpy = jest
        .spyOn(console, "error")
        .mockImplementation(() => {});

      const result = await askDocuments({ query: "Test question" });

      expect(result).toEqual({
        answer: "Sorry, I couldn't process the response.",
        sources: [],
      });
      expect(consoleSpy).toHaveBeenCalled();
      consoleSpy.mockRestore();
    });

    it("should handle missing tool calls", async () => {
      mockPrisma.$queryRaw.mockResolvedValue([
        {
          content: "Some content",
          score: 0.5,
          url: "https://example.com/doc1",
        },
      ]);

      mockChatCompletionsCreate.mockResolvedValue({
        choices: [
          {
            message: {
              tool_calls: null,
            },
          },
        ],
      } as any);

      const result = await askDocuments({ query: "Test question" });

      expect(result).toEqual({
        answer: "Sorry, I don't know the answer to that.",
        sources: [],
      });
    });

    it("should handle empty tool calls array", async () => {
      mockPrisma.$queryRaw.mockResolvedValue([
        {
          content: "Some content",
          score: 0.5,
          url: "https://example.com/doc1",
        },
      ]);

      mockChatCompletionsCreate.mockResolvedValue({
        choices: [
          {
            message: {
              tool_calls: [],
            },
          },
        ],
      } as any);

      const result = await askDocuments({ query: "Test question" });

      expect(result).toEqual({
        answer: "Sorry, I don't know the answer to that.",
        sources: [],
      });
    });

    it("should handle tool call with wrong type", async () => {
      mockPrisma.$queryRaw.mockResolvedValue([
        {
          content: "Some content",
          score: 0.5,
          url: "https://example.com/doc1",
        },
      ]);

      mockChatCompletionsCreate.mockResolvedValue({
        choices: [
          {
            message: {
              tool_calls: [
                {
                  type: "retrieval",
                  function: {
                    name: "answer_with_sources",
                    arguments: "{}",
                  },
                },
              ],
            },
          },
        ],
      } as any);

      const result = await askDocuments({ query: "Test question" });

      expect(result).toEqual({
        answer: "Sorry, I don't know the answer to that.",
        sources: [],
      });
    });
  });
});
