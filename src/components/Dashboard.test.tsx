import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import Dashboard from "./Dashboard";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("Dashboard", () => {
  it("zeigt den Ladezustand an", () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(() => new Promise<Response>(() => {}))
    );

    render(<Dashboard />);

    expect(screen.getByRole("status")).toBeInTheDocument();
  });

  it("lädt die Daten aller drei Ressourcen", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => []
    });

    vi.stubGlobal("fetch", fetchMock);

    render(<Dashboard />);

    expect(
      await screen.findByText("Heutige Ausgaben", {
        exact: false
      })
    ).toBeInTheDocument();

    expect(fetchMock).toHaveBeenCalledWith("/api/geraete", expect.anything());

    expect(fetchMock).toHaveBeenCalledWith("/api/personen", expect.anything());

    expect(fetchMock).toHaveBeenCalledWith(
      "/api/reservierungen",
      expect.anything()
    );
  });

  it("zeigt bei einem Netzwerkfehler eine Fehlermeldung", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockRejectedValue(new Error("Netzwerkfehler"))
    );

    render(<Dashboard />);

    expect(await screen.findByRole("alert")).toBeInTheDocument();
  });

  it("behandelt einen HTTP-Fehler", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        status: 500
      })
    );

    render(<Dashboard />);

    expect(await screen.findByRole("alert")).toBeInTheDocument();
  });
});
