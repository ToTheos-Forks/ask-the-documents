import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { DocumentsList } from './DocumentsList';
import '@testing-library/jest-dom';

// Mock the wasp/client/operations module
jest.mock('wasp/client/operations', () => ({
  getDocuments: jest.fn(),
  useQuery: jest.fn(),
  deleteDocument: jest.fn(),
  deleteAllDocuments: jest.fn(),
}));

// Mock @heroui/react components
jest.mock('@heroui/react', () => ({
  Card: ({ children, className }: { children: React.ReactNode; className?: string }) => (
    <div className={`card ${className || ''}`}>{children}</div>
  ),
  CardBody: ({ children }: { children: React.ReactNode }) => (
    <div className="card-body">{children}</div>
  ),
  Button: ({
    children,
    onClick,
    onPress,
    color,
    variant,
  }: {
    children: React.ReactNode;
    onClick?: () => void;
    onPress?: () => void;
    color?: string;
    variant?: string;
  }) => (
    <button
      className={`button ${color || ''} ${variant || ''}`}
      onClick={onClick || onPress}
    >
      {children}
    </button>
  ),
  Modal: ({
    children,
    isOpen,
    onOpenChange,
  }: {
    children: React.ReactNode;
    isOpen: boolean;
    onOpenChange?: () => void;
  }) => (
    <div
      className={`modal ${isOpen ? 'open' : 'closed'}`}
      data-open={isOpen}
      onClick={onOpenChange}
      role="dialog"
    >
      {children}
    </div>
  ),
  ModalContent: ({ children }: { children: React.ReactNode }) => (
    <div className="modal-content">{children}</div>
  ),
  ModalHeader: ({ children, className }: { children: React.ReactNode; className?: string }) => (
    <div className={`modal-header ${className || ''}`}>{children}</div>
  ),
  ModalBody: ({ children }: { children: React.ReactNode }) => (
    <div className="modal-body">{children}</div>
  ),
  ModalFooter: ({ children }: { children: React.ReactNode }) => (
    <div className="modal-footer">{children}</div>
  ),
  useDisclosure: () => {
    const [isOpen, setIsOpen] = React.useState(false);
    return {
      isOpen,
      onOpen: () => setIsOpen(true),
      onClose: () => setIsOpen(false),
      onOpenChange: () => setIsOpen((prev) => !prev),
    };
  },
}));

// Mock DocumentCard component
jest.mock('../DocumentCard', () => ({
  DocumentCard: ({
    document,
    onDelete,
  }: {
    document: { id: string; title: string; url: string; content: string };
    onDelete?: () => void;
  }) => (
    <div className="document-card" data-id={document.id}>
      <h3>{document.title}</h3>
      {onDelete && (
        <button onClick={onDelete} className="delete-button">
          Delete
        </button>
      )}
    </div>
  ),
}));

describe('DocumentsList', () => {
  const mockDocuments = [
    { id: '1', title: 'Document 1', url: 'https://example.com/doc1', content: 'Content 1' },
    { id: '2', title: 'Document 2', url: 'https://example.com/doc2', content: 'Content 2' },
  ];

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders the header', () => {
    (jest.mocked(require('wasp/client/operations').useQuery) as jest.Mock).mockReturnValue({
      data: mockDocuments,
      isLoading: false,
    });

    render(<DocumentsList />);

    expect(screen.getByRole('heading', { name: /Documents/i })).toBeInTheDocument();
  });

  it('renders loading state when isLoading is true', () => {
    (jest.mocked(require('wasp/client/operations').useQuery) as jest.Mock).mockReturnValue({
      data: undefined,
      isLoading: true,
    });

    render(<DocumentsList />);

    expect(screen.getByText(/Loading.../i)).toBeInTheDocument();
  });

  it('renders "No documents yet" message when documents array is empty', () => {
    (jest.mocked(require('wasp/client/operations').useQuery) as jest.Mock).mockReturnValue({
      data: [],
      isLoading: false,
    });

    render(<DocumentsList />);

    expect(screen.getByText(/No documents yet/i)).toBeInTheDocument();
  });

  it('does not render "Delete All" button when there are no documents', () => {
    (jest.mocked(require('wasp/client/operations').useQuery) as jest.Mock).mockReturnValue({
      data: [],
      isLoading: false,
    });

    render(<DocumentsList />);

    // The button should not be in the document when there are no documents
    const buttons = screen.getAllByRole('button');
    const deleteAllButtons = buttons.filter(
      (btn) => btn.textContent === 'Delete All' && btn.classList.contains('flat')
    );
    expect(deleteAllButtons.length).toBe(0);
  });

  it('renders "Delete All" button when there are documents', () => {
    (jest.mocked(require('wasp/client/operations').useQuery) as jest.Mock).mockReturnValue({
      data: mockDocuments,
      isLoading: false,
    });

    render(<DocumentsList />);

    // Find the Delete All button with flat variant (the one in the header)
    const buttons = screen.getAllByRole('button');
    const deleteAllButton = buttons.find(
      (btn) => btn.textContent === 'Delete All' && btn.classList.contains('flat')
    );
    expect(deleteAllButton).toBeInTheDocument();
  });

  it('renders documents as DocumentCard components', () => {
    (jest.mocked(require('wasp/client/operations').useQuery) as jest.Mock).mockReturnValue({
      data: mockDocuments,
      isLoading: false,
    });

    render(<DocumentsList />);

    expect(screen.getByText('Document 1')).toBeInTheDocument();
    expect(screen.getByText('Document 2')).toBeInTheDocument();
  });

  it('renders correct number of DocumentCard components', () => {
    (jest.mocked(require('wasp/client/operations').useQuery) as jest.Mock).mockReturnValue({
      data: mockDocuments,
      isLoading: false,
    });

    render(<DocumentsList />);

    const documentCards = document.querySelectorAll('.document-card');
    expect(documentCards).toHaveLength(2);
  });

  it('passes correct document props to DocumentCard', () => {
    (jest.mocked(require('wasp/client/operations').useQuery) as jest.Mock).mockReturnValue({
      data: mockDocuments,
      isLoading: false,
    });

    render(<DocumentsList />);

    const card1 = document.querySelector('[data-id="1"]');
    const card2 = document.querySelector('[data-id="2"]');
    expect(card1).toBeInTheDocument();
    expect(card2).toBeInTheDocument();
  });

  it('opens delete all modal when "Delete All" button is clicked', () => {
    (jest.mocked(require('wasp/client/operations').useQuery) as jest.Mock).mockReturnValue({
      data: mockDocuments,
      isLoading: false,
    });

    render(<DocumentsList />);

    // Find the Delete All button with flat variant (the one in the header)
    const buttons = screen.getAllByRole('button');
    const deleteAllButton = buttons.find(
      (btn) => btn.textContent === 'Delete All' && btn.classList.contains('flat')
    );
    fireEvent.click(deleteAllButton!);

    const modal = document.querySelector('.modal.open');
    expect(modal).toBeInTheDocument();
  });

  it('calls deleteAllDocuments when confirming delete all', async () => {
    const { deleteAllDocuments } = require('wasp/client/operations');
    (jest.mocked(require('wasp/client/operations').useQuery) as jest.Mock).mockReturnValue({
      data: mockDocuments,
      isLoading: false,
    });

    render(<DocumentsList />);

    // Find the Delete All button with flat variant (the one in the header)
    const buttons = screen.getAllByRole('button');
    const deleteAllButton = buttons.find(
      (btn) => btn.textContent === 'Delete All' && btn.classList.contains('flat')
    );
    fireEvent.click(deleteAllButton!);

    // Find and click the confirm delete button in the modal (the one without flat variant)
    const allDeleteButtons = screen.getAllByRole('button', { name: /Delete All/i });
    const confirmButton = allDeleteButtons.find(
      (btn) => !btn.classList.contains('flat')
    );
    fireEvent.click(confirmButton!);

    await waitFor(() => {
      expect(deleteAllDocuments).toHaveBeenCalled();
    });
  });

  it('does not show loading state when documents are loaded', () => {
    (jest.mocked(require('wasp/client/operations').useQuery) as jest.Mock).mockReturnValue({
      data: mockDocuments,
      isLoading: false,
    });

    render(<DocumentsList />);

    expect(screen.queryByText(/Loading.../i)).not.toBeInTheDocument();
  });

  it('does not show "No documents yet" when there are documents', () => {
    (jest.mocked(require('wasp/client/operations').useQuery) as jest.Mock).mockReturnValue({
      data: mockDocuments,
      isLoading: false,
    });

    render(<DocumentsList />);

    expect(screen.queryByText(/No documents yet/i)).not.toBeInTheDocument();
  });

  it('renders documents with correct keys', () => {
    (jest.mocked(require('wasp/client/operations').useQuery) as jest.Mock).mockReturnValue({
      data: mockDocuments,
      isLoading: false,
    });

    render(<DocumentsList />);

    const card1 = document.querySelector('[data-id="1"]');
    const card2 = document.querySelector('[data-id="2"]');
    expect(card1?.querySelector('h3')).toHaveTextContent('Document 1');
    expect(card2?.querySelector('h3')).toHaveTextContent('Document 2');
  });

  it('shows modal header with correct text', () => {
    (jest.mocked(require('wasp/client/operations').useQuery) as jest.Mock).mockReturnValue({
      data: mockDocuments,
      isLoading: false,
    });

    render(<DocumentsList />);

    // Find the Delete All button with flat variant (the one in the header)
    const buttons = screen.getAllByRole('button');
    const deleteAllButton = buttons.find(
      (btn) => btn.textContent === 'Delete All' && btn.classList.contains('flat')
    );
    fireEvent.click(deleteAllButton!);

    const modalHeader = document.querySelector('.modal-header');
    expect(modalHeader).toHaveTextContent('Delete All Documents');
  });

  it('shows modal body with warning message', () => {
    (jest.mocked(require('wasp/client/operations').useQuery) as jest.Mock).mockReturnValue({
      data: mockDocuments,
      isLoading: false,
    });

    render(<DocumentsList />);

    // Find the Delete All button with flat variant (the one in the header)
    const buttons = screen.getAllByRole('button');
    const deleteAllButton = buttons.find(
      (btn) => btn.textContent === 'Delete All' && btn.classList.contains('flat')
    );
    fireEvent.click(deleteAllButton!);

    expect(
      screen.getByText(/Are you sure you want to delete all documents/i),
    ).toBeInTheDocument();
  });

  it('has Cancel button in modal footer', () => {
    (jest.mocked(require('wasp/client/operations').useQuery) as jest.Mock).mockReturnValue({
      data: mockDocuments,
      isLoading: false,
    });

    render(<DocumentsList />);

    // Find the Delete All button with flat variant (the one in the header)
    const buttons = screen.getAllByRole('button');
    const deleteAllButton = buttons.find(
      (btn) => btn.textContent === 'Delete All' && btn.classList.contains('flat')
    );
    fireEvent.click(deleteAllButton!);

    expect(screen.getByRole('button', { name: /Cancel/i })).toBeInTheDocument();
  });

  it('has Delete All button in modal footer', () => {
    (jest.mocked(require('wasp/client/operations').useQuery) as jest.Mock).mockReturnValue({
      data: mockDocuments,
      isLoading: false,
    });

    render(<DocumentsList />);

    // Find the Delete All button with flat variant (the one in the header)
    const buttons = screen.getAllByRole('button');
    const deleteAllButton = buttons.find(
      (btn) => btn.textContent === 'Delete All' && btn.classList.contains('flat')
    );
    fireEvent.click(deleteAllButton!);

    // Check that there are now 2 Delete All buttons (one in header, one in modal)
    const allDeleteButtons = screen.getAllByRole('button', { name: /Delete All/i });
    expect(allDeleteButtons).toHaveLength(2);
  });

  it('renders documents list when documents is not null and has items', () => {
    (jest.mocked(require('wasp/client/operations').useQuery) as jest.Mock).mockReturnValue({
      data: mockDocuments,
      isLoading: false,
    });

    const { container } = render(<DocumentsList />);

    const documentsContainer = container.querySelector('.mt-4');
    expect(documentsContainer).toBeInTheDocument();
  });

  it('does not render documents list when documents is null', () => {
    (jest.mocked(require('wasp/client/operations').useQuery) as jest.Mock).mockReturnValue({
      data: null,
      isLoading: false,
    });

    render(<DocumentsList />);

    const documentCards = document.querySelectorAll('.document-card');
    expect(documentCards).toHaveLength(0);
  });
});
