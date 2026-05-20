import React from "react";
import { render } from "@testing-library/react";
import { Outlet } from "./reactRouterDom";

describe("reactRouterDom mocks", () => {
  describe("Outlet", () => {
    it("should render a div with data-testid='outlet'", () => {
      const { getByTestId } = render(React.createElement(Outlet));
      const element = getByTestId("outlet");
      expect(element.tagName).toBe("DIV");
    });

    it("should render a div element", () => {
      const { container } = render(React.createElement(Outlet));
      expect(container.querySelector("div")).not.toBeNull();
    });

    it("should display 'Outlet Content' as text", () => {
      const { getByText } = render(React.createElement(Outlet));
      const element = getByText("Outlet Content");
      expect(element).not.toBeNull();
    });
  });
});
