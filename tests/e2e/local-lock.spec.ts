import { expect, test } from "@playwright/test";

test.use({ locale: "pt-BR" });

test("bloqueia no retorno e permite desativar o bloqueio", async ({ page }) => {
  await page.goto("/os");
  await page.getByRole("button", { name: "Pular apresentação" }).click();

  await page.reload();
  await expect(
    page.getByRole("dialog", { name: "Sessão bloqueada" })
  ).toBeVisible();
  await page.getByRole("button", { name: "Entrar" }).click();

  await page.getByLabel("Bloquear nos próximos acessos").uncheck();
  await page.reload();
  await expect(page.getByRole("status")).toContainText("Núcleo preparado.");
  await expect(
    page.getByRole("dialog", { name: "Sessão bloqueada" })
  ).toHaveCount(0);
});

test("rejeita senha incorreta e preserva texto durante bloqueio manual", async ({
  page
}) => {
  await page.goto("/os");
  await page.getByRole("button", { name: "Pular apresentação" }).click();

  await page.getByLabel("Nova senha local").fill("senha de teste 123");
  await page.getByRole("button", { name: "Salvar senha local" }).click();
  await expect(page.getByLabel("Nova senha local")).toHaveValue("");

  const stored = await page.evaluate(() =>
    localStorage.getItem("ws-os:lock:v1")
  );
  expect(stored).not.toContain("senha de teste 123");

  await page.getByLabel("Nova senha local").fill("rascunho em edição");
  const lockButton = page.getByRole("button", { name: "Bloquear agora" });
  await lockButton.focus();
  await lockButton.press("Enter");
  await expect(
    page.getByRole("dialog", { name: "Sessão bloqueada" })
  ).toBeVisible();

  await page.getByLabel("Senha local", { exact: true }).fill("senha errada");
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(
    page.getByRole("alert").filter({ hasText: "Senha local incorreta" })
  ).toBeVisible();

  await page
    .getByLabel("Senha local", { exact: true })
    .fill("senha de teste 123");
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(page.getByLabel("Nova senha local")).toHaveValue(
    "rascunho em edição"
  );

  await expect(lockButton).toBeFocused();

  await page.reload();
  await expect(
    page.getByRole("dialog", { name: "Sessão bloqueada" })
  ).toBeVisible();
  await page
    .getByLabel("Senha local", { exact: true })
    .fill("senha de teste 123");
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(page.getByRole("status")).toContainText("Núcleo preparado.");
});

test("recupera a senha visual sem conceder acesso administrativo", async ({
  page
}) => {
  await page.goto("/os");
  await page.getByRole("button", { name: "Pular apresentação" }).click();
  await page.getByLabel("Nova senha local").fill("senha de teste 123");
  await page.getByRole("button", { name: "Salvar senha local" }).click();

  await page.getByRole("button", { name: "Bloquear agora" }).click();
  await page.getByRole("button", { name: "Esqueci a senha local" }).click();
  await page.getByRole("button", { name: "Redefinir bloqueio local" }).click();

  await expect(
    page.getByLabel("Bloquear nos próximos acessos")
  ).not.toBeChecked();
  await page.reload();
  await expect(
    page.getByRole("dialog", { name: "Sessão bloqueada" })
  ).toHaveCount(0);
  await expect(page.getByRole("status")).toContainText("Núcleo preparado.");

  const response = await page.goto("/admin");
  expect(response?.status()).toBe(404);
});
