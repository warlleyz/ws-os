import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import HomePage from "../../src/app/page";

describe("página inicial", () => {
  it("apresenta o título principal ao visitante", () => {
    render(<HomePage />);

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "Portfólio em construção"
      })
    ).toBeDefined();
  });
});
