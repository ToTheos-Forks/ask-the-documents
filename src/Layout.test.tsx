import { render, screen } from "@testing-library/react";
import { Layout } from "./Layout";
import { useAuth, logout, googleSignInUrl } from "wasp/client/auth";
import "@testing-library/jest-dom";

describe("Layout", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders the navbar brand with correct text", () => {
    (useAuth as jest.Mock).mockReturnValue({ data: null });
    render(<Layout />);
    expect(screen.getByText("Ask The Documents")).toBeInTheDocument();
  });

  it("renders login button when user is not authenticated", () => {
    (useAuth as jest.Mock).mockReturnValue({ data: null });
    render(<Layout />);
    expect(screen.getByText("Login with Google")).toBeInTheDocument();
  });

  it("login button has correct href to google sign in url", () => {
    (useAuth as jest.Mock).mockReturnValue({ data: null });
    render(<Layout />);
    const button = screen.getByTestId("button");
    expect(button).toHaveAttribute("href", googleSignInUrl);
  });

  it("renders logout button when user is authenticated", () => {
    (useAuth as jest.Mock).mockReturnValue({ data: { id: "1", email: "test@example.com" } });
    render(<Layout />);
    expect(screen.getByText("Logout")).toBeInTheDocument();
  });

  it("logout button calls logout function on click", () => {
    (useAuth as jest.Mock).mockReturnValue({ data: { id: "1", email: "test@example.com" } });
    render(<Layout />);
    const button = screen.getByTestId("button");
    button.click();
    expect(logout).toHaveBeenCalled();
  });

  it("renders Outlet component", () => {
    (useAuth as jest.Mock).mockReturnValue({ data: null });
    render(<Layout />);
    expect(screen.getByTestId("outlet")).toBeInTheDocument();
  });

  it("renders HeroUIProvider wrapper", () => {
    (useAuth as jest.Mock).mockReturnValue({ data: null });
    render(<Layout />);
    expect(screen.getByTestId("heroui-provider")).toBeInTheDocument();
  });
});
