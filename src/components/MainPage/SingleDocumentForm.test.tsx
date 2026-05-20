import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { SingleDocumentForm } from './SingleDocumentForm';
import '@testing-library/jest-dom';

// Mock the wasp/client/operations module
jest.mock('wasp/client/operations', () => ({
  embedDocument: jest.fn(),
}));

// Mock react-hook-form
jest.mock('react-hook-form', () => ({
  useForm: jest.fn(),
}));

// Mock @heroui/react components
jest.mock('@heroui/react', () => ({
  Input: React.forwardRef(({
    label,
    variant,
    errorMessage,
    description,
    value,
    onChange,
    name,
    id,
    ...props
  }: {
    label?: string;
    variant?: string;
    errorMessage?: string;
    description?: string;
    value?: string;
    onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
    name?: string;
    id?: string;
  }, ref) => {
    const inputId = id || `input-${name || 'unknown'}`;
    const labelId = `label-${name || 'unknown'}`;
    return (
      <div className="input-wrapper" data-name={name}>
        <label id={labelId} className="input-label" htmlFor={inputId}>{label}</label>
        {description && <span className="input-description">{description}</span>}
        <input
          ref={ref}
          id={inputId}
          aria-labelledby={labelId}
          className={`input ${variant || ''}`}
          value={value}
          onChange={(e) => {
            onChange?.(e);
          }}
          name={name}
          {...props}
        />
        {errorMessage && <span className="input-error">{errorMessage}</span>}
      </div>
    );
  }),
  Button: ({
    children,
    onClick,
    type,
    color,
  }: {
    children: React.ReactNode;
    onClick?: () => void;
    type?: string;
    color?: string;
  }) => (
    <button
      className={`button ${color || ''}`}
      onClick={onClick}
      type={type}
    >
      {children}
    </button>
  ),
}));

describe('SingleDocumentForm', () => {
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

  it('renders the form with URL input and submit button', () => {
    render(<SingleDocumentForm />);

    expect(screen.getByLabelText('Website URL')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Add Document' })).toBeInTheDocument();
  });

  it('renders URL input with correct attributes', () => {
    render(<SingleDocumentForm />);

    const urlInput = screen.getByLabelText('Website URL');
    expect(urlInput).toHaveAttribute('name', 'url');
  });

  it('renders Content CSS Selector input with description', () => {
    render(<SingleDocumentForm />);

    expect(screen.getByLabelText('Content CSS Selector')).toBeInTheDocument();
    expect(
      screen.getByText('Where to pull the content from? (it\'s `body` by default)')
    ).toBeInTheDocument();
  });

  it('renders submit button with correct type', () => {
    render(<SingleDocumentForm />);

    const submitButton = screen.getByRole('button', { name: 'Add Document' });
    expect(submitButton).toHaveAttribute('type', 'submit');
  });

  it('calls embedDocument with form data when form is submitted', async () => {
    const mockEmbedDocument = require('wasp/client/operations').embedDocument;
    const mockSubmitHandler = jest.fn();

    (jest.mocked(require('react-hook-form').useForm) as jest.Mock).mockReturnValue({
      register: mockRegister,
      handleSubmit: mockHandleSubmit.mockImplementation((fn) => {
        // Simulate form submission with data
        return (e: React.FormEvent) => {
          e.preventDefault();
          mockSubmitHandler({ url: 'https://example.com', selector: '.content' });
          fn({ url: 'https://example.com', selector: '.content' });
        };
      }),
      formState: mockFormState,
    });

    render(<SingleDocumentForm />);

    const form = screen.getByLabelText('Website URL').closest('form');
    fireEvent.submit(form!);

    await waitFor(() => {
      expect(mockEmbedDocument).toHaveBeenCalledWith({
        url: 'https://example.com',
        selector: '.content',
      });
    });
  });

  it('calls embedDocument with only URL when selector is not provided', async () => {
    const mockEmbedDocument = require('wasp/client/operations').embedDocument;

    (jest.mocked(require('react-hook-form').useForm) as jest.Mock).mockReturnValue({
      register: mockRegister,
      handleSubmit: mockHandleSubmit.mockImplementation((fn) => {
        return (e: React.FormEvent) => {
          e.preventDefault();
          fn({ url: 'https://example.com' });
        };
      }),
      formState: mockFormState,
    });

    render(<SingleDocumentForm />);

    const form = screen.getByLabelText('Website URL').closest('form');
    fireEvent.submit(form!);

    await waitFor(() => {
      expect(mockEmbedDocument).toHaveBeenCalledWith({
        url: 'https://example.com',
      });
    });
  });

  it('displays error message for invalid URL', () => {
    (jest.mocked(require('react-hook-form').useForm) as jest.Mock).mockReturnValue({
      register: mockRegister,
      handleSubmit: mockHandleSubmit,
      formState: {
        errors: {
          url: {
            message: 'Website URL is invalid',
          },
        },
      },
    });

    render(<SingleDocumentForm />);

    expect(screen.getByText('Website URL is invalid')).toBeInTheDocument();
  });

  it('displays error message when URL is required but not provided', () => {
    (jest.mocked(require('react-hook-form').useForm) as jest.Mock).mockReturnValue({
      register: mockRegister,
      handleSubmit: mockHandleSubmit,
      formState: {
        errors: {
          url: {
            message: 'Website URL is required',
          },
        },
      },
    });

    render(<SingleDocumentForm />);

    expect(screen.getByText('Website URL is required')).toBeInTheDocument();
  });

  it('does not display error message when there are no errors', () => {
    render(<SingleDocumentForm />);

    expect(screen.queryByText('Website URL is required')).not.toBeInTheDocument();
    expect(screen.queryByText('Website URL is invalid')).not.toBeInTheDocument();
  });

  it('registers URL field with validation', () => {
    render(<SingleDocumentForm />);

    expect(mockRegister).toHaveBeenCalledWith('url', {
      required: 'Website URL is required',
      validate: expect.any(Function),
    });
  });

  it('validates URL correctly for valid URL', () => {
    render(<SingleDocumentForm />);

    const registerCall = mockRegister.mock.calls.find(
      (call: unknown[]) => call[0] === 'url'
    );
    const validateFn = registerCall[1].validate;

    expect(validateFn('https://example.com')).toBe(true);
    expect(validateFn('http://example.com')).toBe(true);
    expect(validateFn('https://example.com/path?query=value')).toBe(true);
  });

  it('validates URL correctly for invalid URL', () => {
    render(<SingleDocumentForm />);

    const registerCall = mockRegister.mock.calls.find(
      (call: unknown[]) => call[0] === 'url'
    );
    const validateFn = registerCall[1].validate;

    expect(validateFn('not-a-url')).toBe('Website URL is invalid');
    expect(validateFn('')).toBe('Website URL is invalid');
    expect(validateFn('ht!tp://invalid')).toBe('Website URL is invalid');
  });

  it('registers selector field without validation', () => {
    render(<SingleDocumentForm />);

    expect(mockRegister).toHaveBeenCalledWith('selector');
  });

  it('renders form with correct structure', () => {
    const { container } = render(<SingleDocumentForm />);

    const form = container.querySelector('form');
    expect(form).toBeInTheDocument();

    const inputs = container.querySelectorAll('.input-wrapper');
    expect(inputs).toHaveLength(2);
  });

  it('renders URL input with bordered variant', () => {
    render(<SingleDocumentForm />);

    const urlInputWrapper = screen.getByLabelText('Website URL').closest('.input-wrapper');
    const urlInput = urlInputWrapper?.querySelector('input');
    expect(urlInput).toHaveClass('bordered');
  });

  it('renders selector input with bordered variant', () => {
    render(<SingleDocumentForm />);

    const selectorInputWrapper = screen.getByLabelText('Content CSS Selector').closest('.input-wrapper');
    const selectorInput = selectorInputWrapper?.querySelector('input');
    expect(selectorInput).toHaveClass('bordered');
  });

  it('renders submit button with primary color', () => {
    render(<SingleDocumentForm />);

    const submitButton = screen.getByRole('button', { name: 'Add Document' });
    expect(submitButton).toHaveClass('primary');
  });

  it('has two input fields', () => {
    render(<SingleDocumentForm />);

    const inputs = screen.getAllByRole('textbox');
    expect(inputs).toHaveLength(2);
  });

  it('URL input is the first input field', () => {
    render(<SingleDocumentForm />);

    const inputs = screen.getAllByRole('textbox');
    expect(inputs[0]).toHaveAttribute('name', 'url');
  });

  it('selector input is the second input field', () => {
    render(<SingleDocumentForm />);

    const inputs = screen.getAllByRole('textbox');
    expect(inputs[1]).toHaveAttribute('name', 'selector');
  });
});
