import { render } from '@testing-library/react';
import { SearchIcon } from './SearchIcon';
import '@testing-library/jest-dom';

describe('SearchIcon', () => {
  it('renders the SVG element', () => {
    const { container } = render(<SearchIcon />);
    const svg = container.querySelector('svg');
    expect(svg).toBeInTheDocument();
  });

  it('uses default size of 24', () => {
    const { container } = render(<SearchIcon />);
    const svg = container.querySelector('svg');
    expect(svg).toHaveAttribute('width', '24');
    expect(svg).toHaveAttribute('height', '24');
  });

  it('uses custom size when provided', () => {
    const { container } = render(<SearchIcon size={32} />);
    const svg = container.querySelector('svg');
    expect(svg).toHaveAttribute('width', '32');
    expect(svg).toHaveAttribute('height', '32');
  });

  it('uses default strokeWidth of 1.5', () => {
    const { container } = render(<SearchIcon />);
    const paths = container.querySelectorAll('path');
    expect(paths[0]).toHaveAttribute('stroke-width', '1.5');
  });

  it('uses custom strokeWidth when provided', () => {
    const { container } = render(<SearchIcon strokeWidth={2} />);
    const paths = container.querySelectorAll('path');
    expect(paths[0]).toHaveAttribute('stroke-width', '2');
    expect(paths[1]).toHaveAttribute('stroke-width', '2');
  });

  it('passes additional props to the SVG element', () => {
    const { container } = render(<SearchIcon data-testid="custom-icon" className="test-class" />);
    const svg = container.querySelector('svg');
    expect(svg).toHaveClass('test-class');
  });

  it('has aria-hidden set to true', () => {
    const { container } = render(<SearchIcon />);
    const svg = container.querySelector('svg');
    expect(svg).toHaveAttribute('aria-hidden', 'true');
  });

  it('has focusable set to false', () => {
    const { container } = render(<SearchIcon />);
    const svg = container.querySelector('svg');
    expect(svg).toHaveAttribute('focusable', 'false');
  });

  it('has correct viewBox', () => {
    const { container } = render(<SearchIcon />);
    const svg = container.querySelector('svg');
    expect(svg).toHaveAttribute('viewBox', '0 0 24 24');
  });

  it('renders two path elements', () => {
    const { container } = render(<SearchIcon />);
    const paths = container.querySelectorAll('path');
    expect(paths).toHaveLength(2);
  });
});
