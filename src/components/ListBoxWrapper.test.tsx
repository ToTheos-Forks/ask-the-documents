import { render, screen } from '@testing-library/react';
import { ListboxWrapper } from './ListBoxWrapper';

describe('ListboxWrapper', () => {
  it('renders children correctly', () => {
    render(<ListboxWrapper><span data-testid="child">Test Content</span></ListboxWrapper>);
    expect(screen.getByTestId('child')).not.toBeNull();
    expect(screen.getByTestId('child').textContent).toBe('Test Content');
  });

  it('applies correct base classes to the wrapper div', () => {
    render(<ListboxWrapper><div>Content</div></ListboxWrapper>);
    const wrapper = screen.getByText('Content').parentElement;
    expect(wrapper).not.toBeNull();
    expect(wrapper?.className).toContain('border-small');
    expect(wrapper?.className).toContain('px-1');
    expect(wrapper?.className).toContain('py-2');
    expect(wrapper?.className).toContain('rounded-small');
    expect(wrapper?.className).toContain('border-default-200');
    expect(wrapper?.className).toContain('dark:border-default-100');
  });

  it('renders multiple children', () => {
    render(
      <ListboxWrapper>
        <div>Child 1</div>
        <div>Child 2</div>
      </ListboxWrapper>
    );
    expect(screen.getByText('Child 1')).not.toBeNull();
    expect(screen.getByText('Child 2')).not.toBeNull();
  });
});
