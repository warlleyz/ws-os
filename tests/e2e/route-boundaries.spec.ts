import { expect, test } from "@playwright/test";

test.use({ locale: "pt-BR" });

test("abre a página pública sem inicializar o ambiente", async ({ page }) => {
  await page.goto("/");

  await expect(
    page.getByRole("heading", {
      level: 1,
      name: "Portfólio em construção"
    })
  ).toBeVisible();
  await expect(page.getByText("Núcleo preparado")).toHaveCount(0);
});

test("inicializa a entrada do sistema e a mantém fora do índice", async ({
  page
}) => {
  await page.goto("/os");
  await page.getByRole("button", { name: "Pular apresentação" }).click();

  await expect(
    page.getByRole("heading", { level: 1, name: "Ambiente virtual" })
  ).toBeVisible();
  await expect(
    page.getByRole("status").filter({ hasText: "Núcleo preparado" })
  ).toBeVisible();
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    "content",
    /noindex/
  );

  await page.reload();
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(
    page.getByRole("status").filter({ hasText: "Núcleo preparado" })
  ).toBeVisible();
});

test("permite nova tentativa após falha na seleção do ambiente", async ({
  page
}) => {
  await page.addInitScript(() => {
    const originalMatchMedia = window.matchMedia.bind(window);
    sessionStorage.setItem("boot-test-failure", "1");

    window.matchMedia = (query) => {
      if (
        query === "(pointer: coarse)" &&
        sessionStorage.getItem("boot-test-failure") === "1"
      ) {
        throw new Error("diagnóstico privado de teste");
      }
      return originalMatchMedia(query);
    };
  });

  await page.goto("/os");

  await expect(
    page.getByRole("alert").filter({ hasText: "A inicialização falhou" })
  ).toBeVisible();
  await expect(
    page.getByText("Código de diagnóstico: environment.")
  ).toBeVisible();
  await expect(page.getByText("diagnóstico privado de teste")).toHaveCount(0);

  await page.evaluate(() => sessionStorage.removeItem("boot-test-failure"));

  await page.getByRole("button", { name: "Tentar novamente" }).click();
  await page.getByRole("button", { name: "Pular apresentação" }).click();
  await expect(
    page.getByRole("status").filter({ hasText: "Núcleo preparado" })
  ).toBeVisible();
});

test("preserva o destino direto após o boot sem abrir app inexistente", async ({
  page
}) => {
  const response = await page.goto("/about-me");

  await page.getByRole("button", { name: "Pular apresentação" }).click();

  expect(response?.status()).toBe(200);
  await expect(
    page.getByRole("status").filter({ hasText: "Núcleo preparado" })
  ).toContainText(
    "O destino Sobre Mim foi preservado, mas o aplicativo ainda não está disponível."
  );
  await expect(page).toHaveURL(/\/about-me$/);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    "content",
    /noindex/
  );

  await page.reload();
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(
    page
      .getByRole("status")
      .filter({ hasText: "O destino Sobre Mim foi preservado" })
  ).toBeVisible();
});

test("rejeita um destino desconhecido", async ({ page }) => {
  const response = await page.goto("/destino-desconhecido");

  expect(response?.status()).toBe(404);
  await expect(page.getByText("Núcleo preparado")).toHaveCount(0);
});
