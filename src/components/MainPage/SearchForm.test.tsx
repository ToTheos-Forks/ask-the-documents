import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { SearchForm } from './SearchForm';
import '@testing-library/jest-dom';

// Mock the wasp/client/operations module
jest.mock('wasp/client/operations', () => ({
  searchDocuments: jest.fn(),
}));

// Mock react-hook-form
jest.mock('react-hook-form', () => ({
  useForm: jest.fn(),
}));

// Mock @heroui/react components
jest.mock('@heroui/react', () => ({
  Card: ({ children, className }: { children: React.ReactNode; className?: string }) => (
    <div className={`card ${className || ''}`}>{children}</div>
  ),
  CardHeader: ({ children, className }: { children: React.ReactNode; className?: string }) => (
    <div className={`card-header ${className || ''}`}>{children}</div>
  ),
  CardBody: ({ children }: { children: React.ReactNode }) => (
    <div className="card-body" data-testid="card-body">{children}</div>
  ),
  Divider: () => <div className="divider" data-testid="divider" />,
  Input: React.forwardRef(({
    placeholder,
    startContent,
    type,
    variant,
    value,
    onChange,
    name,
    id,
    ...props
  }: {
    placeholder?: string;
    startContent?: React.ReactNode;
    type?: string;
    variant?: string;
    value?: string;
    onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
    name?: string;
    id?: string;
  }, ref) => {
    const inputId = id || `input-${name || 'unknown'}`;
    return (
      <div className="input-wrapper" data-name={name}>
        {startContent && <span className="input-start-content">{startContent}</span>}
        <input
          ref={ref}
          id={inputId}
          className={`input ${variant || ''}`}
          placeholder={placeholder}
          type={type}
          value={value}
          onChange={(e) => {
            onChange?.(e);
          }}
          name={name}
          {...props}
        />
      </div>
    );
  }),
}));

// Mock SearchIcon
jest.mock('../SearchIcon', () => ({
  SearchIcon: ({ size }: { size: number }) => <span className="search-icon" data-size={size}>SearchIcon</span>,
}));

// Mock DocumentCard
jest.mock('../DocumentCard', () => ({
  DocumentCard: ({ document, footerContent }: { document: { id: string; title: string; url: string; content: string }; footerContent?: React.ReactNode }) => (
    <div className="document-card" data-document-id={document.id} data-testid="document-card">
      <h3>{document.title}</h3>
      <a href={document.url}>{document.url}</a>
      {footerContent && <div className="document-card-footer">{footerContent}</div>}
    </div>
  ),
}));

describe('SearchForm', () => {
  const mockRegister = jest.fn((name) => ({
    name,
    onChange: jest.fn(),
    onBlur: jest.fn(),
    ref: jest.fn(),
  }));
  const mockHandleSubmit = jest.fn((fn) => fn);
  const mockFormState = {
    errors: {},
  };

  beforeEach(() => {
    jest.clearAllMocks();

    (jest.mocked(require('react-hook-form').useForm) as jest.Mock).mockReturnValue({
      register: mockRegister,
      handleSubmit: mockHandleSubmit,
      formState: mockFormState,
    });
  });

  it('renders the search form with search input', () => {
    render(<SearchForm />);

    expect(screen.getByPlaceholderText('Type to search...')).toBeInTheDocument();
  });

  it('renders the card header with correct text', () => {
    render(<SearchForm />);

    expect(screen.getByText('Search documents')).toBeInTheDocument();
  });

  it('renders search input with search type', () => {
    render(<SearchForm />);

    const searchInput = screen.getByPlaceholderText('Type to search...');
    expect(searchInput).toHaveAttribute('type', 'search');
  });

  it('renders search input with bordered variant', () => {
    render(<SearchForm />);

    const searchInput = screen.getByPlaceholderText('Type to search...');
    expect(searchInput).toHaveClass('bordered');
  });

  it('renders search input with placeholder text', () => {
    render(<SearchForm />);

    expect(screen.getByPlaceholderText('Type to search...')).toBeInTheDocument();
  });

  it('renders SearchIcon as start content', () => {
    render(<SearchForm />);

    expect(screen.getByText('SearchIcon')).toBeInTheDocument();
    const searchIcon = screen.getByText('SearchIcon');
    expect(searchIcon).toHaveAttribute('data-size', '18');
  });

  it('registers the query field', () => {
    render(<SearchForm />);

    expect(mockRegister).toHaveBeenCalledWith('query');
  });

  it('does not render results when there are no results', () => {
    render(<SearchForm />);

    expect(screen.queryAllByRole('article')).toHaveLength(0);
  });

  it('renders results when search returns results', async () => {
    const mockSearchDocuments = require('wasp/client/operations').searchDocuments;
    const mockResults = [
      {
        document: {
          id: '1',
          title: 'Test Document 1',
          url: 'https://example.com/doc1',
          content: 'Content 1',
        },
        score: 0.9,
      },
      {
        document: {
          id: '2',
          title: 'Test Document 2',
          url: 'https://example.com/doc2',
          content: 'Content 2',
        },
        score: 0.8,
      },
    ];

    mockSearchDocuments.mockResolvedValue(mockResults);

    const mockSubmitHandler = jest.fn();

    (jest.mocked(require('react-hook-form').useForm) as jest.Mock).mockReturnValue({
      register: mockRegister,
      handleSubmit: mockHandleSubmit.mockImplementation((fn) => {
        return (e: React.FormEvent) => {
          e.preventDefault();
          fn({ query: 'test query' });
        };
      }),
      formState: mockFormState,
    });

    render(<SearchForm />);

    const form = screen.getByPlaceholderText('Type to search...').closest('form');
    fireEvent.submit(form!);

    await waitFor(() => {
      expect(screen.getAllByTestId('document-card')).toHaveLength(2);
    });

    expect(screen.getByText('Test Document 1')).toBeInTheDocument();
    expect(screen.getByText('Test Document 2')).toBeInTheDocument();
  });

  it('displays score in footer content for each result', async () => {
    const mockSearchDocuments = require('wasp/client/operations').searchDocuments;
    const mockResults = [
      {
        document: {
          id: '1',
          title: 'Test Document',
          url: 'https://example.com/doc',
          content: 'Content',
        },
        score: 0.5,
      },
    ];

    mockSearchDocuments.mockResolvedValue(mockResults);

    (jest.mocked(require('react-hook-form').useForm) as jest.Mock).mockReturnValue({
      register: mockRegister,
      handleSubmit: mockHandleSubmit.mockImplementation((fn) => {
        return (e: React.FormEvent) => {
          e.preventDefault();
          fn({ query: 'test query' });
        };
      }),
      formState: mockFormState,
    });

    render(<SearchForm />);

    const form = screen.getByPlaceholderText('Type to search...').closest('form');
    fireEvent.submit(form!);

    await waitFor(() => {
      expect(screen.getByText('Score: 20')).toBeInTheDocument();
    });
  });

  it('calls searchDocuments with query when form is submitted', async () => {
    const mockSearchDocuments = require('wasp/client/operations').searchDocuments;
    mockSearchDocuments.mockResolvedValue([]);

    (jest.mocked(require('react-hook-form').useForm) as jest.Mock).mockReturnValue({
      register: mockRegister,
      handleSubmit: mockHandleSubmit.mockImplementation((fn) => {
        return (e: React.FormEvent) => {
          e.preventDefault();
          fn({ query: 'test query' });
        };
      }),
      formState: mockFormState,
    });

    render(<SearchForm />);

    const form = screen.getByPlaceholderText('Type to search...').closest('form');
    fireEvent.submit(form!);

    await waitFor(() => {
      expect(mockSearchDocuments).toHaveBeenCalledWith({ query: 'test query' });
    });
  });

  it('renders results container with mt-4 class when results exist', async () => {
    const mockSearchDocuments = require('wasp/client/operations').searchDocuments;
    const mockResults = [
      {
        document: {
          id: '1',
          title: 'Test Document',
          url: 'https://example.com/doc',
          content: 'Content',
        },
        score: 0.9,
      },
    ];

    mockSearchDocuments.mockResolvedValue(mockResults);

    (jest.mocked(require('react-hook-form').useForm) as jest.Mock).mockReturnValue({
      register: mockRegister,
      handleSubmit: mockHandleSubmit.mockImplementation((fn) => {
        return (e: React.FormEvent) => {
          e.preventDefault();
          fn({ query: 'test query' });
        };
      }),
      formState: mockFormState,
    });

    render(<SearchForm />);

    const form = screen.getByPlaceholderText('Type to search...').closest('form');
    fireEvent.submit(form!);

    await waitFor(() => {
      const resultsDiv = screen.getByText('Test Document').closest('.mt-4');
      expect(resultsDiv).toBeInTheDocument();
    });
  });

  it('renders multiple document cards for multiple results', async () => {
    const mockSearchDocuments = require('wasp/client/operations').searchDocuments;
    const mockResults = [
      {
        document: { id: '1', title: 'Doc 1', url: 'https://example.com/1', content: 'C1' },
        score: 0.9,
      },
      {
        document: { id: '2', title: 'Doc 2', url: 'https://example.com/2', content: 'C2' },
        score: 0.8,
      },
      {
        document: { id: '3', title: 'Doc 3', url: 'https://example.com/3', content: 'C3' },
        score: 0.7,
      },
    ];

    mockSearchDocuments.mockResolvedValue(mockResults);

    (jest.mocked(require('react-hook-form').useForm) as jest.Mock).mockReturnValue({
      register: mockRegister,
      handleSubmit: mockHandleSubmit.mockImplementation((fn) => {
        return (e: React.FormEvent) => {
          e.preventDefault();
          fn({ query: 'test query' });
        };
      }),
      formState: mockFormState,
    });

    render(<SearchForm />);

    const form = screen.getByPlaceholderText('Type to search...').closest('form');
    fireEvent.submit(form!);

    await waitFor(() => {
      expect(screen.getAllByTestId('document-card')).toHaveLength(3);
    });
  });

  it('renders document card with correct document id', async () => {
    const mockSearchDocuments = require('wasp/client/operations').searchDocuments;
    const mockResults = [
      {
        document: { id: 'unique-id-123', title: 'Test Doc', url: 'https://example.com/doc', content: 'Content' },
        score: 0.9,
      },
    ];

    mockSearchDocuments.mockResolvedValue(mockResults);

    (jest.mocked(require('react-hook-form').useForm) as jest.Mock).mockReturnValue({
      register: mockRegister,
      handleSubmit: mockHandleSubmit.mockImplementation((fn) => {
        return (e: React.FormEvent) => {
          e.preventDefault();
          fn({ query: 'test query' });
        };
      }),
      formState: mockFormState,
    });

    render(<SearchForm />);

    const form = screen.getByPlaceholderText('Type to search...').closest('form');
    fireEvent.submit(form!);

    await waitFor(() => {
      expect(screen.getByTestId('document-card')).toHaveAttribute('data-document-id', 'unique-id-123');
    });
  });

  it('renders Card component as container', () => {
    render(<SearchForm />);

    expect(screen.getByText('Search documents').closest('.card')).toBeInTheDocument();
  });

  it('renders Divider component', () => {
    render(<SearchForm />);

    expect(document.querySelector('.divider')).toBeInTheDocument();
  });

  it('renders form inside CardBody', () => {
    render(<SearchForm />);

    const cardBody = document.querySelector('.card-body');
    expect(cardBody?.querySelector('form')).toBeInTheDocument();
  });
});
