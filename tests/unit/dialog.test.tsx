import { cleanup, render, screen } from "@testing-library/react";
import {
  afterAll,
  afterEach,
  beforeAll,
  describe,
  expect,
  it,
  vi
} from "vitest";
import { Dialog } from "../../src/components/ui/dialog";

const originalShowModal = Object.getOwnPropertyDescriptor(
  HTMLDialogElement.prototype,
  "showModal"
);
const originalClose = Object.getOwnPropertyDescriptor(
  HTMLDialogElement.prototype,
  "close"
);

beforeAll(() => {
  Object.defineProperty(HTMLDialogElement.prototype, "showModal", {
    configurable: true,
    value: function (this: HTMLDialogElement) {
      this.setAttribute("open", "");
    }
  });

  Object.defineProperty(HTMLDialogElement.prototype, "close", {
    configurable: true,
    value: function (this: HTMLDialogElement) {
      this.removeAttribute("open");
      this.dispatchEvent(new Event("close"));
    }
  });
});

afterEach(cleanup);

afterAll(() => {
  if (originalShowModal) {
    Object.defineProperty(
      HTMLDialogElement.prototype,
      "showModal",
      originalShowModal
    );
  } else {
    Reflect.deleteProperty(HTMLDialogElement.prototype, "showModal");
  }

  if (originalClose) {
    Object.defineProperty(HTMLDialogElement.prototype, "close", originalClose);
  } else {
    Reflect.deleteProperty(HTMLDialogElement.prototype, "close");
  }
});

describe("diálogo", () => {
  it("abre com um título e devolve o foco ao fechar", () => {
    const onClose = vi.fn();
    const opener = document.createElement("button");
    opener.textContent = "Abrir diálogo";
    document.body.append(opener);
    opener.focus();

    const { rerender } = render(
      <Dialog open={false} title="Preferências" onClose={onClose}>
        Conteúdo
      </Dialog>
    );

    rerender(
      <Dialog open title="Preferências" onClose={onClose}>
        Conteúdo
      </Dialog>
    );

    const dialog = screen.getByRole("dialog", { name: "Preferências" });
    expect(dialog.textContent).toContain("Conteúdo");

    rerender(
      <Dialog open={false} title="Preferências" onClose={onClose}>
        Conteúdo
      </Dialog>
    );

    expect(dialog.hasAttribute("open")).toBe(false);
    expect(document.activeElement).toBe(opener);
    expect(onClose).toHaveBeenCalledOnce();
    opener.remove();
  });
});
