import { expect, test } from "@playwright/test";

test("abre a página pública diretamente", async ({ page }) => {
  await page.goto("/");

  await expect(
    page.getByRole("heading", { level: 1, name: "Portfólio em construção" })
  ).toBeVisible();
});

test("reserva a entrada do sistema fora do índice", async ({ page }) => {
  await page.goto("/os");

  await expect(
    page.getByRole("heading", {
      level: 1,
      name: "Ambiente virtual em preparação"
    })
  ).toBeVisible();
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    "content",
    /noindex/
  );
});
