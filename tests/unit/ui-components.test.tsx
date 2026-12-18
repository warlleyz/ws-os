import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ActionMenu } from "../../src/components/ui/action-menu";
import { Button } from "../../src/components/ui/button";
import { ErrorState } from "../../src/components/ui/error-state";
import { LoadingState } from "../../src/components/ui/loading-state";
import { TextField } from "../../src/components/ui/text-field";

afterEach(cleanup);

describe("componentes de interface", () => {
  it("impede a ação enquanto o botão carrega", () => {
    const onClick = vi.fn();
    render(
      <Button loading loadingLabel="Salvando" onClick={onClick}>
        Salvar
      </Button>
    );

    const button = screen.getByRole("button", { name: "Salvando" });
    expect(button.hasAttribute("disabled")).toBe(true);
    expect(button.getAttribute("aria-busy")).toBe("true");
    fireEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  it("associa rótulo, dica e erro ao campo", () => {
    render(
      <TextField
        id="nome"
        label="Nome"
        hint="Digite seu nome"
        error="Nome obrigatório"
      />
    );

    const input = screen.getByRole("textbox", { name: "Nome" });
    expect(input.getAttribute("aria-invalid")).toBe("true");
    expect(input.getAttribute("aria-describedby")).toBe("nome-hint nome-error");
    expect(screen.getByRole("alert").textContent).toBe("Nome obrigatório");
  });

  it("anuncia carregamento e oferece nova tentativa após erro", () => {
    const onRetry = vi.fn();
    render(
      <>
        <LoadingState label="Abrindo aplicativo" />
        <ErrorState message="Falha ao abrir" onRetry={onRetry} />
      </>
    );

    expect(screen.getByRole("status").textContent).toContain(
      "Abrindo aplicativo"
    );
    expect(screen.getByRole("alert").textContent).toContain("Falha ao abrir");
    fireEvent.click(screen.getByRole("button", { name: "Tentar novamente" }));
    expect(onRetry).toHaveBeenCalledOnce();
  });

  it("fecha o menu e devolve o foco ao acionador", () => {
    const onSelect = vi.fn();
    const { container } = render(
      <ActionMenu
        label="Ações"
        items={[{ id: "abrir", label: "Abrir", onSelect }]}
      />
    );

    const trigger = container.querySelector("summary");
    const details = container.querySelector("details");
    expect(trigger).not.toBeNull();
    expect(details).not.toBeNull();

    fireEvent.click(trigger!);
    expect(details?.open).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: "Abrir" }));
    expect(onSelect).toHaveBeenCalledOnce();
    expect(details?.open).toBe(false);
    expect(document.activeElement).toBe(trigger);
  });
});
