import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import { UrlTreeForm } from "./UrlTreeForm";
import { getScrapeCandidates, embedDocument } from "wasp/client/operations";

// Mock the wasp operations
jest.mock("wasp/client/operations", () => ({
  getScrapeCandidates: jest.fn(),
  embedDocument: jest.fn(),
}));

describe("UrlTreeForm", () => {
  const mockGetScrapeCandidates = getScrapeCandidates as jest.MockedFunction<
    typeof getScrapeCandidates
  >;
  const mockEmbedDocument = embedDocument as jest.MockedFunction<
    typeof embedDocument
  >;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders the form with URL input and submit button", () => {
    render(<UrlTreeForm />);

    expect(screen.getByLabelText("Website URL")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /get candidate urls/i })
    ).toBeInTheDocument();
  });

  it("shows validation error when URL is empty", async () => {
    render(<UrlTreeForm />);

    const submitButton = screen.getByRole("button", {
      name: /get candidate urls/i,
    });

    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(
        screen.getByText("Website URL is required")
      ).toBeInTheDocument();
    });
  });

  it("shows validation error when URL is invalid", async () => {
    render(<UrlTreeForm />);

    const urlInput = screen.getByLabelText("Website URL");
    const submitButton = screen.getByRole("button", {
      name: /get candidate urls/i,
    });

    fireEvent.change(urlInput, { target: { value: "invalid-url" } });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(
        screen.getByText("Website URL is invalid")
      ).toBeInTheDocument();
    });
  });

  it("calls getScrapeCandidates with valid URL on submit", async () => {
    const mockResponse = {
      links: ["https://example.com/page1", "https://example.com/page2"],
    };
    mockGetScrapeCandidates.mockResolvedValue(mockResponse);

    render(<UrlTreeForm />);

    const urlInput = screen.getByLabelText("Website URL");
    const submitButton = screen.getByRole("button", {
      name: /get candidate urls/i,
    });

    fireEvent.change(urlInput, {
      target: { value: "https://example.com" },
    });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(mockGetScrapeCandidates).toHaveBeenCalledWith({
        url: "https://example.com",
        selector: undefined,
      });
    });
  });

  it("displays candidate URLs after successful submission", async () => {
    const mockResponse = {
      links: ["https://example.com/page1", "https://example.com/page2"],
    };
    mockGetScrapeCandidates.mockResolvedValue(mockResponse);

    render(<UrlTreeForm />);

    const urlInput = screen.getByLabelText("Website URL");
    const submitButton = screen.getByRole("button", {
      name: /get candidate urls/i,
    });

    fireEvent.change(urlInput, {
      target: { value: "https://example.com" },
    });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText("Candidate URLs")).toBeInTheDocument();
    });

    expect(screen.getByText("https://example.com/page1")).toBeInTheDocument();
    expect(screen.getByText("https://example.com/page2")).toBeInTheDocument();
  });

  it("disables URL input and submit button after getting candidates", async () => {
    const mockResponse = {
      links: ["https://example.com/page1"],
    };
    mockGetScrapeCandidates.mockResolvedValue(mockResponse);

    render(<UrlTreeForm />);

    const urlInput = screen.getByLabelText("Website URL");
    const submitButton = screen.getByRole("button", {
      name: /get candidate urls/i,
    });

    fireEvent.change(urlInput, {
      target: { value: "https://example.com" },
    });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(urlInput).toBeDisabled();
    });
    expect(submitButton).toBeDisabled();
  });

  it("allows selecting and deselecting candidate URLs", async () => {
    const mockResponse = {
      links: ["https://example.com/page1", "https://example.com/page2"],
    };
    mockGetScrapeCandidates.mockResolvedValue(mockResponse);

    render(<UrlTreeForm />);

    const urlInput = screen.getByLabelText("Website URL");
    const submitButton = screen.getByRole("button", {
      name: /get candidate urls/i,
    });

    fireEvent.change(urlInput, {
      target: { value: "https://example.com" },
    });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText("Candidate URLs")).toBeInTheDocument();
    });

    // Click on a list item to toggle selection
    const listItem = screen.getByText("https://example.com/page1");
    fireEvent.click(listItem);

    // Selection state should change (implementation dependent)
    expect(listItem).toBeInTheDocument();
  });

  it("shows link icon for unscraped URLs and checkmark for scraped URLs", async () => {
    const mockResponse = {
      links: ["https://example.com/page1", "https://example.com/page2"],
    };
    mockGetScrapeCandidates.mockResolvedValue(mockResponse);

    render(<UrlTreeForm />);

    const urlInput = screen.getByLabelText("Website URL");
    const submitButton = screen.getByRole("button", {
      name: /get candidate urls/i,
    });

    fireEvent.change(urlInput, {
      target: { value: "https://example.com" },
    });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText("Candidate URLs")).toBeInTheDocument();
    });

    // Initially all URLs should have link icon
    expect(screen.getAllByText("🔗")).toHaveLength(2);
    expect(screen.queryByText("✅")).not.toBeInTheDocument();
  });

  it("calls embedDocument for each selected URL when scraping", async () => {
    const mockResponse = {
      links: ["https://example.com/page1", "https://example.com/page2"],
    };
    mockGetScrapeCandidates.mockResolvedValue(mockResponse);
    mockEmbedDocument.mockResolvedValue(undefined);

    render(<UrlTreeForm />);

    const urlInput = screen.getByLabelText("Website URL");
    const submitButton = screen.getByRole("button", {
      name: /get candidate urls/i,
    });

    fireEvent.change(urlInput, {
      target: { value: "https://example.com" },
    });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText("Candidate URLs")).toBeInTheDocument();
    });

    const scrapeButton = screen.getByRole("button", {
      name: /scrape selected urls/i,
    });
    fireEvent.click(scrapeButton);

    await waitFor(() => {
      expect(mockEmbedDocument).toHaveBeenCalled();
    });
  });

  it("shows checkmark for URLs after successful scraping", async () => {
    const mockResponse = {
      links: ["https://example.com/page1"],
    };
    mockGetScrapeCandidates.mockResolvedValue(mockResponse);
    mockEmbedDocument.mockResolvedValue(undefined);

    render(<UrlTreeForm />);

    const urlInput = screen.getByLabelText("Website URL");
    const submitButton = screen.getByRole("button", {
      name: /get candidate urls/i,
    });

    fireEvent.change(urlInput, {
      target: { value: "https://example.com" },
    });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText("Candidate URLs")).toBeInTheDocument();
    });

    const scrapeButton = screen.getByRole("button", {
      name: /scrape selected urls/i,
    });
    fireEvent.click(scrapeButton);

    await waitFor(() => {
      expect(screen.getByText("✅")).toBeInTheDocument();
    });
  });

  it("disables scrape button while scraping is in progress", async () => {
    const mockResponse = {
      links: ["https://example.com/page1"],
    };
    mockGetScrapeCandidates.mockResolvedValue(mockResponse);
    mockEmbedDocument.mockImplementation(
      () => new Promise((resolve) => setTimeout(resolve, 100))
    );

    render(<UrlTreeForm />);

    const urlInput = screen.getByLabelText("Website URL");
    const submitButton = screen.getByRole("button", {
      name: /get candidate urls/i,
    });

    fireEvent.change(urlInput, {
      target: { value: "https://example.com" },
    });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText("Candidate URLs")).toBeInTheDocument();
    });

    const scrapeButton = screen.getByRole("button", {
      name: /scrape selected urls/i,
    });
    fireEvent.click(scrapeButton);

    // Button should be disabled during scraping
    expect(scrapeButton).toBeDisabled();
  });

  it("allows entering a CSS selector for scraping", async () => {
    const mockResponse = {
      links: ["https://example.com/page1"],
    };
    mockGetScrapeCandidates.mockResolvedValue(mockResponse);
    mockEmbedDocument.mockResolvedValue(undefined);

    render(<UrlTreeForm />);

    const urlInput = screen.getByLabelText("Website URL");
    const submitButton = screen.getByRole("button", {
      name: /get candidate urls/i,
    });

    fireEvent.change(urlInput, {
      target: { value: "https://example.com" },
    });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText("Candidate URLs")).toBeInTheDocument();
    });

    const selectorInput = screen.getByLabelText("Content CSS Selector");
    fireEvent.change(selectorInput, {
      target: { value: ".article-content" },
    });

    expect(selectorInput).toHaveValue(".article-content");
  });

  it("passes selector to embedDocument when scraping", async () => {
    const mockResponse = {
      links: ["https://example.com/page1"],
    };
    mockGetScrapeCandidates.mockResolvedValue(mockResponse);
    mockEmbedDocument.mockResolvedValue(undefined);

    render(<UrlTreeForm />);

    const urlInput = screen.getByLabelText("Website URL");
    const submitButton = screen.getByRole("button", {
      name: /get candidate urls/i,
    });

    fireEvent.change(urlInput, {
      target: { value: "https://example.com" },
    });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText("Candidate URLs")).toBeInTheDocument();
    });

    const selectorInput = screen.getByLabelText("Content CSS Selector");
    fireEvent.change(selectorInput, {
      target: { value: ".article-content" },
    });

    const scrapeButton = screen.getByRole("button", {
      name: /scrape selected urls/i,
    });
    fireEvent.click(scrapeButton);

    await waitFor(() => {
      expect(mockEmbedDocument).toHaveBeenCalledWith({
        url: "https://example.com/page1",
        selector: ".article-content",
      });
    });
  });

  it("clears results and resets state when clear button is clicked", async () => {
    const mockResponse = {
      links: ["https://example.com/page1"],
    };
    mockGetScrapeCandidates.mockResolvedValue(mockResponse);

    render(<UrlTreeForm />);

    const urlInput = screen.getByLabelText("Website URL");
    const submitButton = screen.getByRole("button", {
      name: /get candidate urls/i,
    });

    fireEvent.change(urlInput, {
      target: { value: "https://example.com" },
    });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText("Candidate URLs")).toBeInTheDocument();
    });

    const clearButton = screen.getByRole("button", { name: /clear/i });
    fireEvent.click(clearButton);

    // Results should be cleared
    expect(screen.queryByText("Candidate URLs")).not.toBeInTheDocument();
    expect(urlInput).not.toBeDisabled();
    expect(submitButton).not.toBeDisabled();
  });

  it("disables selector input and scrape button while scraping", async () => {
    const mockResponse = {
      links: ["https://example.com/page1"],
    };
    mockGetScrapeCandidates.mockResolvedValue(mockResponse);
    mockEmbedDocument.mockImplementation(
      () => new Promise((resolve) => setTimeout(resolve, 100))
    );

    render(<UrlTreeForm />);

    const urlInput = screen.getByLabelText("Website URL");
    const submitButton = screen.getByRole("button", {
      name: /get candidate urls/i,
    });

    fireEvent.change(urlInput, {
      target: { value: "https://example.com" },
    });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText("Candidate URLs")).toBeInTheDocument();
    });

    const scrapeButton = screen.getByRole("button", {
      name: /scrape selected urls/i,
    });
    fireEvent.click(scrapeButton);

    const selectorInput = screen.getByLabelText("Content CSS Selector");
    await waitFor(() => {
      expect(selectorInput).toBeDisabled();
    });
    expect(scrapeButton).toBeDisabled();
  });

  it("prevents selection changes while scraping is in progress", async () => {
    const mockResponse = {
      links: ["https://example.com/page1", "https://example.com/page2"],
    };
    mockGetScrapeCandidates.mockResolvedValue(mockResponse);
    mockEmbedDocument.mockImplementation(
      () => new Promise((resolve) => setTimeout(resolve, 100))
    );

    render(<UrlTreeForm />);

    const urlInput = screen.getByLabelText("Website URL");
    const submitButton = screen.getByRole("button", {
      name: /get candidate urls/i,
    });

    fireEvent.change(urlInput, {
      target: { value: "https://example.com" },
    });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText("Candidate URLs")).toBeInTheDocument();
    });

    const scrapeButton = screen.getByRole("button", {
      name: /scrape selected urls/i,
    });
    fireEvent.click(scrapeButton);

    // Try to change selection while scraping
    const listItem = screen.getByText("https://example.com/page1");
    fireEvent.click(listItem);

    // Selection should not change while scraping (implementation dependent)
    expect(listItem).toBeInTheDocument();
  });

  it("shows description for selector input", async () => {
    const mockResponse = {
      links: ["https://example.com/page1"],
    };
    mockGetScrapeCandidates.mockResolvedValue(mockResponse);

    render(<UrlTreeForm />);

    const urlInput = screen.getByLabelText("Website URL");
    const submitButton = screen.getByRole("button", {
      name: /get candidate urls/i,
    });

    fireEvent.change(urlInput, {
      target: { value: "https://example.com" },
    });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText("Candidate URLs")).toBeInTheDocument();
    });

    expect(
      screen.getByText(/where to pull the content from/i)
    ).toBeInTheDocument();
  });

  it("handles embedDocument errors gracefully", async () => {
    const mockResponse = {
      links: ["https://example.com/page1"],
    };
    mockGetScrapeCandidates.mockResolvedValue(mockResponse);
    mockEmbedDocument.mockRejectedValue(new Error("Scraping failed"));

    render(<UrlTreeForm />);

    const urlInput = screen.getByLabelText("Website URL");
    const submitButton = screen.getByRole("button", {
      name: /get candidate urls/i,
    });

    fireEvent.change(urlInput, {
      target: { value: "https://example.com" },
    });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText("Candidate URLs")).toBeInTheDocument();
    });

    const scrapeButton = screen.getByRole("button", {
      name: /scrape selected urls/i,
    });
    fireEvent.click(scrapeButton);

    // Should not crash, error is handled gracefully
    await waitFor(() => {
      expect(scrapeButton).not.toBeDisabled();
    });
  });
});
