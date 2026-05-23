import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { DocumentCard } from './DocumentCard';
import '@testing-library/jest-dom';

// Mock the wasp/client/operations module
jest.mock('wasp/client/operations', () => ({
  searchDocuments: jest.fn(),
}));

// Mock react-markdown
jest.mock('react-markdown', () => {
  return function MockMarkdown({ children }: { children: React.ReactNode }) {
    return <div className="markdown">{children}</div>;
  };
});

// Mock @heroui/react components
jest.mock('@heroui/react', () => ({
  Card: ({ children, className }: { children: React.ReactNode; className?: string }) => (
    <div className={`card ${className || ''}`}>{children}</div>
  ),
  CardHeader: ({ children, className }: { children: React.ReactNode; className?: string }) => (
    <div className={`card-header ${className || ''}`}>{children}</div>
  ),
  CardBody: ({ children }: { children: React.ReactNode }) => (
    <div className="card-body">{children}</div>
  ),
  CardFooter: ({ children, className }: { children: React.ReactNode; className?: string }) => (
    <div className={`card-footer ${className || ''}`}>{children}</div>
  ),
  Divider: () => <div className="divider" />,
  ScrollShadow: ({ children }: { children: React.ReactNode }) => (
    <div className="scroll-shadow">{children}</div>
  ),
  Button: ({ children, onClick, color, size }: { children: React.ReactNode; onClick?: () => void; color?: string; size?: string }) => (
    <button className={`button ${color || ''} ${size || ''}`} onClick={onClick}>
      {children}
    </button>
  ),
}));

// Mock LinkIcons
jest.mock('./LinkIcons', () => ({
  LinkIcon: ({ size }: { size: number }) => <span className="link-icon" data-size={size}>LinkIcon</span>,
}));

describe('DocumentCard', () => {
  const mockDocument = {
    id: '1',
    title: 'Test Document',
    url: 'https://example.com/doc',
    content: '# Hello\n\nThis is **markdown** content.',
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders document title', () => {
    render(<DocumentCard document={mockDocument} />);
    expect(screen.getByRole('heading', { name: /Test Document/i })).toBeInTheDocument();
  });

  it('renders document url as a link', () => {
    render(<DocumentCard document={mockDocument} />);
    const link = screen.getByRole('link', { name: /https:\/\/example.com\/doc/i });
    expect(link).toBeInTheDocument();
    expect(link).toHaveAttribute('href', 'https://example.com/doc');
    expect(link).toHaveAttribute('target', '_blank');
  });

  it('renders document content using ReactMarkdown', () => {
    render(<DocumentCard document={mockDocument} />);
    expect(screen.getByText(/Hello/i)).toBeInTheDocument();
    expect(screen.getByText(/This is/i)).toBeInTheDocument();
    expect(screen.getByText(/markdown/i)).toBeInTheDocument();
  });

  it('does not render delete button when onDelete is not provided', () => {
    render(<DocumentCard document={mockDocument} />);
    expect(screen.queryByRole('button', { name: /Delete/i })).not.toBeInTheDocument();
  });

  it('renders delete button when onDelete is provided', () => {
    const onDeleteMock = jest.fn();
    render(<DocumentCard document={mockDocument} onDelete={onDeleteMock} />);
    const deleteButton = screen.getByRole('button', { name: /Delete/i });
    expect(deleteButton).toBeInTheDocument();
  });

  it('calls onDelete when delete button is clicked', () => {
    const onDeleteMock = jest.fn();
    render(<DocumentCard document={mockDocument} onDelete={onDeleteMock} />);
    const deleteButton = screen.getByRole('button', { name: /Delete/i });
    fireEvent.click(deleteButton);
    expect(onDeleteMock).toHaveBeenCalledTimes(1);
  });

  it('does not render footer when footerContent is not provided', () => {
    render(<DocumentCard document={mockDocument} />);
    expect(screen.queryByRole('contentinfo')).not.toBeInTheDocument();
  });

  it('renders footerContent when provided', () => {
    render(<DocumentCard document={mockDocument} footerContent={<span>Footer Text</span>} />);
    expect(screen.getByText(/Footer Text/i)).toBeInTheDocument();
  });

  it('renders LinkIcon with correct size', () => {
    render(<DocumentCard document={mockDocument} />);
    const linkIcon = screen.getByText('LinkIcon');
    expect(linkIcon).toBeInTheDocument();
    expect(linkIcon).toHaveAttribute('data-size', '16');
  });

  it('applies correct className to Card', () => {
    const { container } = render(<DocumentCard document={mockDocument} />);
    expect(container.firstChild).toHaveClass('mt-2');
  });
});
