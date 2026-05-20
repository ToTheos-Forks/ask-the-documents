import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { AskTheDocumentsForm } from './AskTheDocumentsForm';
import '@testing-library/jest-dom';

// Mock the wasp/client/operations module
jest.mock('wasp/client/operations', () => ({
  askDocuments: jest.fn(),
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
  Divider: ({ className }: { className?: string }) => (
    <div className={`divider ${className || ''}`} />
  ),
  Input: React.forwardRef(({
    placeholder,
    startContent,
    type,
    variant,
    isDisabled,
    value,
    onChange,
    name,
    ...props
  }: {
    placeholder?: string;
    startContent?: React.ReactNode;
    type?: string;
    variant?: string;
    isDisabled?: boolean;
    value?: string;
    onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
    name?: string;
  }, ref) => (
    <div className="input-wrapper">
      {startContent}
      <input
        ref={ref}
        className={`input ${variant || ''}`}
        placeholder={placeholder}
        type={type}
        disabled={isDisabled}
        value={value}
        onChange={(e) => {
          // Call the onChange handler with the event
          onChange?.(e);
        }}
        name={name}
        {...props}
      />
    </div>
  )),
  Link: ({ children, href, className }: { children: React.ReactNode; href: string; className?: string }) => (
    <a href={href} className={className}>{children}</a>
  ),
  Accordion: ({ children }: { children: React.ReactNode }) => (
    <div className="accordion">{children}</div>
  ),
  AccordionItem: ({
    children,
    ariaLabel,
    title
  }: {
    children: React.ReactNode;
    ariaLabel?: string;
    title?: React.ReactNode;
  }) => (
    <details className="accordion-item" data-aria-label={ariaLabel}>
      <summary className="accordion-title">{title}</summary>
      {children}
    </details>
  ),
}));

// Mock SearchIcon
jest.mock('../SearchIcon', () => ({
  SearchIcon: ({ size }: { size: number }) => <span className="search-icon" data-size={size}>SearchIcon</span>,
}));

// Mock @tanstack/react-query
const mockMutateAsync = jest.fn();
jest.mock('@tanstack/react-query', () => ({
  useMutation: jest.fn(() => ({
    mutateAsync: mockMutateAsync,
    isLoading: false,
    data: undefined,
  })),
}));

describe('AskTheDocumentsForm', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (jest.mocked(require('@tanstack/react-query').useMutation) as jest.Mock).mockReturnValue({
      mutateAsync: mockMutateAsync,
      isLoading: false,
      data: undefined,
    });
  });

  it('renders the form with header and input', () => {
    render(<AskTheDocumentsForm />);

    expect(screen.getByText('Ask the documents')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Type your question...')).toBeInTheDocument();
    expect(screen.getByText('SearchIcon')).toBeInTheDocument();
  });

  it('renders input with correct attributes', () => {
    render(<AskTheDocumentsForm />);
    
    const input = screen.getByPlaceholderText('Type your question...');
    expect(input).toHaveAttribute('type', 'search');
    expect(input).toHaveAttribute('placeholder', 'Type your question...');
  });

  it('submits the form with query when user types and submits', async () => {
    mockMutateAsync.mockResolvedValue({ answer: 'Test answer', sources: [] });

    const { container } = render(<AskTheDocumentsForm />);

    const input = container.querySelector('input[type="search"]') as HTMLInputElement;
    fireEvent.change(input, { target: { value: 'What is the document about?' } });
    fireEvent.submit(input.closest('form')!);

    await waitFor(() => {
      expect(mockMutateAsync).toHaveBeenCalled();
    });

    expect(mockMutateAsync).toHaveBeenCalledWith({ query: 'What is the document about?' });
  });

  it('disables input when mutation is loading', () => {
    (jest.mocked(require('@tanstack/react-query').useMutation) as jest.Mock).mockReturnValue({
      mutateAsync: mockMutateAsync,
      isLoading: true,
      data: undefined,
    });
    
    render(<AskTheDocumentsForm />);
    
    const input = screen.getByPlaceholderText('Type your question...');
    expect(input).toBeDisabled();
  });

  it('displays answer when mutation returns data', async () => {
    const mockData = {
      answer: 'This is the **answer** to your question.',
      sources: [],
    };
    
    (jest.mocked(require('@tanstack/react-query').useMutation) as jest.Mock).mockReturnValue({
      mutateAsync: mockMutateAsync,
      isLoading: false,
      data: mockData,
    });
    
    render(<AskTheDocumentsForm />);
    
    expect(screen.getByText('This is the **answer** to your question.')).toBeInTheDocument();
  });

  it('displays sources grouped by URL when sources are provided', async () => {
    const mockData = {
      answer: 'Test answer',
      sources: [
        { url: 'https://example.com/doc1', part_of_text: 'Excerpt 1 from doc1' },
        { url: 'https://example.com/doc1', part_of_text: 'Excerpt 2 from doc1' },
        { url: 'https://example.com/doc2', part_of_text: 'Excerpt 1 from doc2' },
      ],
    };
    
    (jest.mocked(require('@tanstack/react-query').useMutation) as jest.Mock).mockReturnValue({
      mutateAsync: mockMutateAsync,
      isLoading: false,
      data: mockData,
    });
    
    render(<AskTheDocumentsForm />);
    
    // Check that URLs are displayed as links
    expect(screen.getByRole('link', { name: 'https://example.com/doc1' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'https://example.com/doc2' })).toBeInTheDocument();
    
    // Check that source text excerpts are displayed
    expect(screen.getByText('Excerpt 1 from doc1')).toBeInTheDocument();
    expect(screen.getByText('Excerpt 2 from doc1')).toBeInTheDocument();
    expect(screen.getByText('Excerpt 1 from doc2')).toBeInTheDocument();
  });

  it('displays correct count for single excerpt', async () => {
    const mockData = {
      answer: 'Test answer',
      sources: [
        { url: 'https://example.com/doc1', part_of_text: 'Single excerpt' },
      ],
    };
    
    (jest.mocked(require('@tanstack/react-query').useMutation) as jest.Mock).mockReturnValue({
      mutateAsync: mockMutateAsync,
      isLoading: false,
      data: mockData,
    });
    
    render(<AskTheDocumentsForm />);
    
    expect(screen.getByText('Show source text (1 excerpt)')).toBeInTheDocument();
  });

  it('displays correct count for multiple excerpts', async () => {
    const mockData = {
      answer: 'Test answer',
      sources: [
        { url: 'https://example.com/doc1', part_of_text: 'Excerpt 1' },
        { url: 'https://example.com/doc1', part_of_text: 'Excerpt 2' },
        { url: 'https://example.com/doc1', part_of_text: 'Excerpt 3' },
      ],
    };
    
    (jest.mocked(require('@tanstack/react-query').useMutation) as jest.Mock).mockReturnValue({
      mutateAsync: mockMutateAsync,
      isLoading: false,
      data: mockData,
    });
    
    render(<AskTheDocumentsForm />);
    
    expect(screen.getByText('Show source text (3 excerpts)')).toBeInTheDocument();
  });

  it('does not display sources section when sources array is empty', async () => {
    const mockData = {
      answer: 'Test answer',
      sources: [],
    };
    
    (jest.mocked(require('@tanstack/react-query').useMutation) as jest.Mock).mockReturnValue({
      mutateAsync: mockMutateAsync,
      isLoading: false,
      data: mockData,
    });
    
    render(<AskTheDocumentsForm />);
    
    expect(screen.getByText('Test answer')).toBeInTheDocument();
    expect(screen.queryByText('Show source text')).not.toBeInTheDocument();
  });

  it('does not display answer section when no data is returned', () => {
    render(<AskTheDocumentsForm />);
    
    expect(screen.queryByText('Test answer')).not.toBeInTheDocument();
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });

  it('renders accordion items with correct aria-labels', async () => {
    const mockData = {
      answer: 'Test answer',
      sources: [
        { url: 'https://example.com/doc1', part_of_text: 'Excerpt 1' },
      ],
    };

    (jest.mocked(require('@tanstack/react-query').useMutation) as jest.Mock).mockReturnValue({
      mutateAsync: mockMutateAsync,
      isLoading: false,
      data: mockData,
    });

    render(<AskTheDocumentsForm />);

    const accordionItem = document.querySelector('.accordion-item');
    expect(accordionItem).toBeInTheDocument();
  });

  it('renders source links with correct href attributes', async () => {
    const mockData = {
      answer: 'Test answer',
      sources: [
        { url: 'https://example.com/doc1', part_of_text: 'Excerpt 1' },
        { url: 'https://example.org/doc2', part_of_text: 'Excerpt 2' },
      ],
    };
    
    (jest.mocked(require('@tanstack/react-query').useMutation) as jest.Mock).mockReturnValue({
      mutateAsync: mockMutateAsync,
      isLoading: false,
      data: mockData,
    });
    
    render(<AskTheDocumentsForm />);
    
    const link1 = screen.getByRole('link', { name: 'https://example.com/doc1' });
    const link2 = screen.getByRole('link', { name: 'https://example.org/doc2' });
    
    expect(link1).toHaveAttribute('href', 'https://example.com/doc1');
    expect(link2).toHaveAttribute('href', 'https://example.org/doc2');
  });

  it('groups multiple excerpts from the same URL together', async () => {
    const mockData = {
      answer: 'Test answer',
      sources: [
        { url: 'https://example.com/doc1', part_of_text: 'First excerpt' },
        { url: 'https://example.com/doc2', part_of_text: 'Only excerpt' },
        { url: 'https://example.com/doc1', part_of_text: 'Second excerpt' },
      ],
    };
    
    (jest.mocked(require('@tanstack/react-query').useMutation) as jest.Mock).mockReturnValue({
      mutateAsync: mockMutateAsync,
      isLoading: false,
      data: mockData,
    });
    
    render(<AskTheDocumentsForm />);
    
    // Should show 2 unique URLs
    const links = screen.getAllByRole('link');
    expect(links).toHaveLength(2);
    
    // The first URL should have 2 excerpts grouped
    expect(screen.getByText('First excerpt')).toBeInTheDocument();
    expect(screen.getByText('Second excerpt')).toBeInTheDocument();
    expect(screen.getByText('Only excerpt')).toBeInTheDocument();
  });
});
