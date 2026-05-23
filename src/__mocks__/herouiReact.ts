import React from "react";

export const HeroUIProvider = ({ children }: { children: React.ReactNode }) => {
  return React.createElement("div", { "data-testid": "heroui-provider" }, children);
};

export const Navbar = ({ children }: { children: React.ReactNode }) => {
  return React.createElement("nav", { "data-testid": "navbar" }, children);
};

export const NavbarBrand = ({ children }: { children: React.ReactNode }) => {
  return React.createElement("div", { "data-testid": "navbar-brand" }, children);
};

export const NavbarContent = ({ children }: { children: React.ReactNode }) => {
  return React.createElement("div", { "data-testid": "navbar-content" }, children);
};

export const NavbarItem = ({ children }: { children: React.ReactNode }) => {
  return React.createElement("div", { "data-testid": "navbar-item" }, children);
};

export const Link = ({ children, href }: { children: React.ReactNode; href?: string }) => {
  return React.createElement("a", { "data-testid": "link", href }, children);
};

export const Button = React.forwardRef(
  (
    {
      children,
      onClick,
      href,
      color,
      variant,
      as,
      type,
      isDisabled,
      className,
    }: {
      children: React.ReactNode;
      onClick?: () => void;
      href?: string;
      color?: string;
      variant?: string;
      as?: React.ComponentType;
      type?: string;
      isDisabled?: boolean;
      className?: string;
    },
    ref: React.Ref<HTMLButtonElement>
  ) => {
    const props: Record<string, unknown> = { "data-testid": "button", ref, type };
    if (onClick) props.onClick = onClick;
    if (href) props.href = href;
    if (isDisabled) props.disabled = true;
    if (className) props.className = className;
    return React.createElement("button", props, children);
  }
);

export const Input = React.forwardRef(
  (
    {
      label,
      errorMessage,
      variant,
      description,
      isDisabled,
      id,
      name,
      ...props
    }: {
      label?: string;
      errorMessage?: string;
      variant?: string;
      description?: string;
      isDisabled?: boolean;
      id?: string;
      name?: string;
    },
    ref: React.Ref<HTMLInputElement>
  ) => {
    const inputId = id || name;
    return React.createElement(
      "div",
      {},
      label
        ? React.createElement("label", { htmlFor: inputId }, label)
        : null,
      React.createElement("input", {
        ...props,
        ref,
        id: inputId,
        name,
        disabled: isDisabled,
      }),
      errorMessage
        ? React.createElement("span", { role: "alert" }, errorMessage)
        : null,
      description
        ? React.createElement("small", {}, description)
        : null
    );
  }
);

export const Listbox = ({
  children,
  selectionMode,
  selectedKeys,
  onSelectionChange,
  variant,
  ariaLabel,
  disallowEmptySelection,
}: {
  children: React.ReactNode;
  selectionMode?: string;
  selectedKeys?: Set<string>;
  onSelectionChange?: (keys: Set<string>) => void;
  variant?: string;
  ariaLabel?: string;
  disallowEmptySelection?: boolean;
}) => {
  return React.createElement(
    "ul",
    {
      "data-variant": variant,
      "data-selection-mode": selectionMode,
      "aria-label": ariaLabel,
      "data-disallow-empty": disallowEmptySelection,
    },
    children
  );
};

export const ListboxItem = ({
  children,
  startContent,
}: {
  children: React.ReactNode;
  startContent?: React.ReactNode;
}) => {
  return React.createElement(
    "li",
    {},
    startContent,
    children
  );
};
