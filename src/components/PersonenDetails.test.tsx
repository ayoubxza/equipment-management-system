import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import PersonenDetails from "./PersonenDetails";
import type { Person } from "../types/types";

const person: Person = {
  id: "1",
  name: "Max Mustermann",
  email: "max@example.com",
  gruppe: "studierende"
};

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("PersonenDetails", () => {
  it("lädt die Reservierungen der ausgewählten Person", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => []
    });

    vi.stubGlobal("fetch", fetchMock);

    render(<PersonenDetails person={person} onClose={vi.fn()} />);

    expect(await screen.findByText("Maximales Kontingent")).toBeInTheDocument();

    expect(fetchMock).toHaveBeenCalledWith(
      "/api/reservierungen?person_id=1",
      expect.anything()
    );
  });

  it.each([
    ["studierende", "2"],
    ["mitarbeitende", "5"]
  ] as const)(
    "zeigt das richtige Kontingent für %s",
    async (gruppe, kontingent) => {
      vi.stubGlobal(
        "fetch",
        vi.fn().mockResolvedValue({
          ok: true,
          json: async () => []
        })
      );

      render(
        <PersonenDetails person={{ ...person, gruppe }} onClose={vi.fn()} />
      );

      const beschriftung = await screen.findByText("Maximales Kontingent");

      expect(beschriftung.parentElement).toHaveTextContent(kontingent);
    }
  );

  it("ermöglicht die Rückkehr zur Übersicht", () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(() => new Promise<Response>(() => {}))
    );

    const onClose = vi.fn();

    render(<PersonenDetails person={person} onClose={onClose} />);

    fireEvent.click(
      screen.getByRole("button", {
        name: "Zurück zur Übersicht"
      })
    );

    expect(onClose).toHaveBeenCalledOnce();
  });

  it("zeigt Fehler beim Laden der Reservierungen an", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockRejectedValue(new Error("Netzwerkfehler"))
    );

    render(<PersonenDetails person={person} onClose={vi.fn()} />);

    expect(await screen.findByRole("alert")).toBeInTheDocument();
  });
});
