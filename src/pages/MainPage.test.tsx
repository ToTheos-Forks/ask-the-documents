import "@testing-library/jest-dom";
import { render, screen } from "@testing-library/react";
import { Main } from "./MainPage";

// Mock useAuth from wasp/client/auth
jest.mock("wasp/client/auth", () => ({
  useAuth: jest.fn(),
}));

// Mock HeroUI components
jest.mock("@heroui/react", () => ({
  ...jest.requireActual("@heroui/react"),
  Tabs: ({ children, "aria-label": ariaLabel }: { children: React.ReactNode; "aria-label"?: string }) => (
    <div data-testid="tabs" data-aria-label={ariaLabel}>{children}</div>
  ),
  Tab: ({ children, title }: { children: React.ReactNode; title: string }) => (
    <div data-testid="tab" data-title={title}>{children}</div>
  ),
  Card: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="card">{children}</div>
  ),
  CardHeader: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="card-header">{children}</div>
  ),
  CardBody: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="card-body">{children}</div>
  ),
  Divider: () => <div data-testid="divider" />,
  Input: ({ placeholder, type, "data-testid": dataTestId }: { placeholder?: string; type?: string; "data-testid"?: string }) => (
    <input data-testid={dataTestId || "input"} placeholder={placeholder} type={type} />
  ),
  Link: ({ children, href }: { children: React.ReactNode; href?: string }) => (
    <a data-testid="link" href={href}>{children}</a>
  ),
  Accordion: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="accordion">{children}</div>
  ),
  AccordionItem: ({ children, title }: { children: React.ReactNode; title: React.ReactNode }) => (
    <div data-testid="accordion-item">{title}{children}</div>
  ),
  Button: ({ children, onClick, color, variant }: { children: React.ReactNode; onClick?: () => void; color?: string; variant?: string }) => (
    <button data-testid="button" onClick={onClick}>{children}</button>
  ),
  Modal: ({ children, isOpen }: { children: React.ReactNode; isOpen: boolean }) => (
    <div data-testid="modal" data-is-open={isOpen}>{children}</div>
  ),
  ModalContent: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="modal-content">{children}</div>
  ),
  ModalHeader: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="modal-header">{children}</div>
  ),
  ModalBody: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="modal-body">{children}</div>
  ),
  ModalFooter: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="modal-footer">{children}</div>
  ),
  useDisclosure: () => ({
    isOpen: false,
    onOpen: jest.fn(),
    onClose: jest.fn(),
    onOpenChange: jest.fn(),
  }),
  Listbox: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="listbox">{children}</div>
  ),
  ListboxItem: ({ children, key }: { children: React.ReactNode; key: string }) => (
    <div data-testid="listbox-item" data-key={key}>{children}</div>
  ),
}));

// Mock child components
jest.mock("../components/MainPage/AskTheDocumentsForm", () => ({
  AskTheDocumentsForm: () => <div data-testid="ask-documents-form">AskTheDocumentsForm</div>,
}));

jest.mock("../components/MainPage/UrlTreeForm", () => ({
  UrlTreeForm: () => <div data-testid="url-tree-form">UrlTreeForm</div>,
}));

jest.mock("../components/MainPage/SingleDocumentForm", () => ({
  SingleDocumentForm: () => <div data-testid="single-document-form">SingleDocumentForm</div>,
}));

jest.mock("../components/MainPage/DocumentsList", () => ({
  DocumentsList: () => <div data-testid="documents-list">DocumentsList</div>,
}));

jest.mock("../components/MainPage/SearchForm", () => ({
  SearchForm: () => <div data-testid="search-form">SearchForm</div>,
}));

const { useAuth } = jest.requireMock("wasp/client/auth");

describe("MainPage", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("when user is not authenticated", () => {
    beforeEach(() => {
      useAuth.mockReturnValue({ data: null });
    });

    it("renders only AskTheDocumentsForm when user is not logged in", () => {
      render(<Main />);

      expect(screen.getByTestId("ask-documents-form")).toBeInTheDocument();
      expect(screen.queryByTestId("url-tree-form")).not.toBeInTheDocument();
      expect(screen.queryByTestId("single-document-form")).not.toBeInTheDocument();
      expect(screen.queryByTestId("documents-list")).not.toBeInTheDocument();
      expect(screen.queryByTestId("search-form")).not.toBeInTheDocument();
    });

    it("renders the container with pt-8 class when user is not logged in", () => {
      const { container } = render(<Main />);

      expect(container.querySelector(".pt-8")).toBeInTheDocument();
    });

    it("renders the container with max-w-4xl class when user is not logged in", () => {
      const { container } = render(<Main />);

      expect(container.querySelector(".max-w-4xl")).toBeInTheDocument();
    });
  });

  describe("when user is authenticated", () => {
    const mockUser = {
      id: "user-1",
      email: "test@example.com",
    };

    beforeEach(() => {
      useAuth.mockReturnValue({ data: mockUser });
    });

    it("renders AskTheDocumentsForm in the Ask tab", () => {
      render(<Main />);

      expect(screen.getByTestId("ask-documents-form")).toBeInTheDocument();
    });

    it("renders UrlTreeForm in the Add Document tab under URL Tree", () => {
      render(<Main />);

      expect(screen.getByTestId("url-tree-form")).toBeInTheDocument();
    });

    it("renders SingleDocumentForm in the Add Document tab under Single URL", () => {
      render(<Main />);

      expect(screen.getByTestId("single-document-form")).toBeInTheDocument();
    });

    it("renders DocumentsList in the Add Document tab", () => {
      render(<Main />);

      expect(screen.getByTestId("documents-list")).toBeInTheDocument();
    });

    it("renders SearchForm in the Search tab", () => {
      render(<Main />);

      expect(screen.getByTestId("search-form")).toBeInTheDocument();
    });

    it("renders the container with pt-8 class when user is logged in", () => {
      const { container } = render(<Main />);

      expect(container.querySelector(".pt-8")).toBeInTheDocument();
    });

    it("renders the container with max-w-4xl class when user is logged in", () => {
      const { container } = render(<Main />);

      expect(container.querySelector(".max-w-4xl")).toBeInTheDocument();
    });

    it("renders the main Tabs component with Options aria-label", () => {
      const { container } = render(<Main />);

      expect(container.querySelector('[data-aria-label="Options"]')).toBeInTheDocument();
    });

    it("renders the Card component in Add Document tab", () => {
      const { container } = render(<Main />);

      expect(container.querySelector('[data-testid="card-header"]')).toBeInTheDocument();
      expect(container).toHaveTextContent("Let's embed with Wasp and pg-vector");
    });

    it("renders the inner Tabs for Adding Options (URL Tree and Single URL)", () => {
      const { container } = render(<Main />);

      expect(container.querySelector('[data-aria-label="Adding Options"]')).toBeInTheDocument();
    });
  });
});
