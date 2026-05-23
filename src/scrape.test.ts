// Unmock axios and scrape to test the real implementation
jest.unmock("axios");
jest.unmock("./scrape");

import axios from "axios";
import * as Cheerio from "cheerio";

// Mock axios.get at runtime
jest.spyOn(axios, "get");

describe("scrape.ts", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("getLinksToScrape", () => {
    it("should return the starting URL and all same-origin links from the page", async () => {
      const { getLinksToScrape } = await import("./scrape");
      const startingUrl = "https://example.com";
      const html = `
        <html>
          <body>
            <a href="/">Home</a>
            <a href="/about">About</a>
            <a href="https://example.com/contact">Contact</a>
            <a href="https://other.com/external">External</a>
            <a href="https://example.com/file.pdf">PDF</a>
          </body>
        </html>
      `;
      (axios.get as jest.Mock).mockResolvedValue({ data: html });

      const result = await getLinksToScrape(startingUrl);

      expect(result.links).toContain("https://example.com/");
      expect(result.links).toContain("https://example.com/about");
      expect(result.links).toContain("https://example.com/contact");
      expect(result.links).not.toContain("https://other.com/external");
      expect(result.links).not.toContain("https://example.com/file.pdf");
    });

    it("should handle relative URLs correctly", async () => {
      const { getLinksToScrape } = await import("./scrape");
      const startingUrl = "https://example.com/page/";
      const html = `
        <html>
          <body>
            <a href="../parent">Parent</a>
            <a href="sibling">Sibling</a>
          </body>
        </html>
      `;
      (axios.get as jest.Mock).mockResolvedValue({ data: html });

      const result = await getLinksToScrape(startingUrl);

      expect(result.links).toContain("https://example.com/parent");
      expect(result.links).toContain("https://example.com/page/sibling");
    });

    it("should remove hash fragments from URLs", async () => {
      const { getLinksToScrape } = await import("./scrape");
      const startingUrl = "https://example.com";
      const html = `
        <html>
          <body>
            <a href="/page#section">Section</a>
          </body>
        </html>
      `;
      (axios.get as jest.Mock).mockResolvedValue({ data: html });

      const result = await getLinksToScrape(startingUrl);

      expect(result.links).toContain("https://example.com/page");
      expect(result.links).not.toContain("https://example.com/page#section");
    });

    it("should deduplicate links", async () => {
      const { getLinksToScrape } = await import("./scrape");
      const startingUrl = "https://example.com";
      const html = `
        <html>
          <body>
            <a href="/page">Page 1</a>
            <a href="/page">Page 2</a>
          </body>
        </html>
      `;
      (axios.get as jest.Mock).mockResolvedValue({ data: html });

      const result = await getLinksToScrape(startingUrl);

      const pageLinks = result.links.filter((link: string) =>
        link.endsWith("/page")
      );
      expect(pageLinks.length).toBe(1);
    });
  });

  describe("getContent", () => {
    it("should scrape URL and return title, content, and markdown content", async () => {
      const { getContent } = await import("./scrape");
      const url = "https://example1.com";
      const html = `
        <html>
          <head><title>Test Page</title></head>
          <body>
            <h1>Hello World</h1>
            <p>This is a test.</p>
          </body>
        </html>
      `;
      (axios.get as jest.Mock).mockResolvedValue({ data: html });

      const result = await getContent(url);

      expect(result.title).toBe("Test Page");
      expect(result.content).toContain("Hello World");
      expect(result.content).toContain("This is a test.");
      expect(result.markdownContent).toContain("# Hello World");
    });

    it("should use a custom content selector", async () => {
      const { getContent } = await import("./scrape");
      const url = "https://example2.com";
      const html = `
        <html>
          <head><title>Test Page</title></head>
          <body>
            <div id="main">
              <h1>Main Content</h1>
            </div>
            <div id="sidebar">
              <h1>Sidebar</h1>
            </div>
          </body>
        </html>
      `;
      (axios.get as jest.Mock).mockResolvedValue({ data: html });

      const result = await getContent(url, "#main");

      expect(result.content).toContain("Main Content");
      expect(result.content).not.toContain("Sidebar");
    });

    it("should cache results and return cached value on subsequent calls", async () => {
      const { getContent } = await import("./scrape");
      const url = "https://example-cache.com";
      const html = `
        <html>
          <head><title>Test Page</title></head>
          <body><p>Content</p></body>
        </html>
      `;
      (axios.get as jest.Mock).mockResolvedValue({ data: html });

      const result1 = await getContent(url);
      const result2 = await getContent(url);

      expect(axios.get).toHaveBeenCalledTimes(1);
      expect(result1).toEqual(result2);
    });

    it("should cache results separately for different content selectors", async () => {
      const { getContent } = await import("./scrape");
      const url = "https://example-cache2.com";
      const html = `
        <html>
          <head><title>Test Page</title></head>
          <body>
            <div id="main">Main</div>
            <div id="sidebar">Sidebar</div>
          </body>
        </html>
      `;
      (axios.get as jest.Mock).mockResolvedValue({ data: html });

      await getContent(url, "#main");
      await getContent(url, "#sidebar");
      await getContent(url, "#main");

      expect(axios.get).toHaveBeenCalledTimes(2);
    });

    it("should return empty string for markdown content when html is null", async () => {
      const { getContent } = await import("./scrape");
      const url = "https://example3.com";
      const html = `
        <html>
          <head><title>Test Page</title></head>
          <body></body>
        </html>
      `;
      (axios.get as jest.Mock).mockResolvedValue({ data: html });

      const result = await getContent(url, ".nonexistent");

      expect(result.markdownContent).toBe("");
    });
  });
});
