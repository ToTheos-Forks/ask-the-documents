import { render } from '@testing-library/react';
import { LinkIcon } from './LinkIcons';
import '@testing-library/jest-dom';

describe('LinkIcon', () => {
  it('renders without crashing', () => {
    const { container } = render(<LinkIcon />);
    const svgElement = container.querySelector('svg');
    expect(svgElement).toBeInTheDocument();
  });

  it('uses default size of 24', () => {
    const { container } = render(<LinkIcon />);
    const svgElement = container.querySelector('svg');
    expect(svgElement).toHaveAttribute('height', '24');
    expect(svgElement).toHaveAttribute('width', '24');
  });

  it('uses default strokeWidth of 1.5', () => {
    const { container } = render(<LinkIcon />);
    const svgElement = container.querySelector('svg');
    expect(svgElement).toHaveAttribute('stroke-width', '1.5');
  });

  it('accepts custom size prop', () => {
    const { container } = render(<LinkIcon size={32} />);
    const svgElement = container.querySelector('svg');
    expect(svgElement).toHaveAttribute('height', '32');
    expect(svgElement).toHaveAttribute('width', '32');
  });

  it('accepts custom strokeWidth prop', () => {
    const { container } = render(<LinkIcon strokeWidth={2} />);
    const svgElement = container.querySelector('svg');
    expect(svgElement).toHaveAttribute('stroke-width', '2');
  });

  it('passes additional props to svg element', () => {
    const { container } = render(<LinkIcon className="custom-class" data-testid="link-icon" />);
    const svgElement = container.querySelector('svg');
    expect(svgElement).toHaveClass('custom-class');
  });

  it('renders the correct path d attribute', () => {
    const { container } = render(<LinkIcon />);
    const pathElement = container.querySelector('path');
    expect(pathElement).toHaveAttribute('d', 'M13.19 8.688a4.5 4.5 0 011.242 7.244l-4.5 4.5a4.5 4.5 0 01-6.364-6.364l1.757-1.757m13.35-.622l1.757-1.757a4.5 4.5 0 00-6.364-6.364l-4.5 4.5a4.5 4.5 0 001.242 7.244');
  });

  it('has correct strokeLinecap and strokeLinejoin', () => {
    const { container } = render(<LinkIcon />);
    const pathElement = container.querySelector('path');
    expect(pathElement).toHaveAttribute('stroke-linecap', 'round');
    expect(pathElement).toHaveAttribute('stroke-linejoin', 'round');
  });
});
