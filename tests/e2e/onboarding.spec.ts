import { expect, test } from "@playwright/test";

test.use({ locale: "pt-BR" });

test("conclui o primeiro acesso e retoma o tutorial interrompido", async ({
  page
}) => {
  await page.goto("/os");
  await expect(
    page.getByRole("heading", { name: "Bem-vindo ao warlleys.dev" })
  ).toBeVisible();

  await page.getByRole("button", { name: "Continuar" }).click();
  await page.getByLabel("Tema").selectOption("dark");
  await page.getByLabel("Tamanho do texto").selectOption("1.25");
  await page.getByLabel("Reduzir movimento").check();
  await page.getByLabel("Idioma").selectOption("en");

  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(page.locator("html")).toHaveAttribute(
    "data-reduced-motion",
    "true"
  );
  await expect(page.locator("html")).toHaveCSS("--text-scale", "1.25");

  await page.getByRole("button", { name: "Continue" }).click();
  await expect(
    page.getByRole("heading", { name: "How to navigate" })
  ).toBeVisible();

  await page.reload();
  await expect(
    page.getByRole("heading", { name: "How to navigate" })
  ).toBeVisible();

  await page.getByRole("button", { name: "Finish" }).click();
  await expect(page.getByRole("status")).toContainText("Core ready.");

  await page.reload();
  await page.getByRole("button", { name: "Enter" }).click();
  await expect(page.getByRole("status")).toContainText("Core ready.");
  await expect(
    page.getByRole("heading", { name: "How to navigate" })
  ).toHaveCount(0);
});

test("pula a apresentação e não a repete no retorno", async ({ page }) => {
  await page.goto("/about-me");
  await expect(
    page.getByRole("heading", { name: "Bem-vindo ao warlleys.dev" })
  ).toBeVisible();

  await page.getByRole("button", { name: "Pular apresentação" }).click();
  await expect(page.getByRole("status")).toContainText(
    "O destino Sobre Mim foi preservado"
  );

  await page.reload();
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(page.getByRole("status")).toContainText(
    "O destino Sobre Mim foi preservado"
  );
  await expect(
    page.getByRole("heading", { name: "Bem-vindo ao warlleys.dev" })
  ).toHaveCount(0);
});

test("avisa quando não consegue salvar e mantém a sessão utilizável", async ({
  page
}) => {
  await page.addInitScript(() => {
    const originalSetItem = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      if (key === "ws-os:onboarding:v1") {
        throw new Error("gravação indisponível");
      }
      return originalSetItem.call(this, key, value);
    };
  });

  await page.goto("/os");
  await page.getByRole("button", { name: "Continuar" }).click();

  await expect(
    page.getByRole("alert").filter({ hasText: "Não foi possível salvar" })
  ).toBeVisible();
  await page.getByRole("button", { name: "Pular apresentação" }).click();
  await expect(page.getByRole("status")).toContainText("Núcleo preparado.");

  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Bem-vindo ao warlleys.dev" })
  ).toBeVisible();
});
