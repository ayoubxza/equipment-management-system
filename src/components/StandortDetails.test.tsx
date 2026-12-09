import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import StandortDetails from "./StandortDetails";
import type { Standort, Geraet } from "../types/types";

const standort: Standort = {
  id: "1",
  name: "Testlabor",
  gebaeude: "Gebäude A",
  ansprechperson_id: "1",
  ansprechperson: "Max Mustermann"
};

const geraet: Geraet = {
  id: "1",
  name: "Testkamera",
  beschreibung: "Digitalkamera",
  inventarnummer: "CAM-001",
  zustand: "verfuegbar",
  max_ausleihdauer_tage: 5,
  standort_id: "1",
  kategorien: []
};

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("StandortDetails", () => {
  it("lädt und zeigt die zugeordneten Geräte", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => [geraet]
    });

    vi.stubGlobal("fetch", fetchMock);

    render(<StandortDetails standort={standort} onClose={vi.fn()} />);

    expect(await screen.findByText("Testkamera")).toBeInTheDocument();

    expect(fetchMock).toHaveBeenCalledWith(
      "/api/geraete?standort_id=1",
      expect.anything()
    );
  });

  it("zeigt einen leeren Standort korrekt an", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => []
      })
    );

    render(<StandortDetails standort={standort} onClose={vi.fn()} />);

    expect(
      await screen.findByText("Diesem Standort sind keine Geräte zugeordnet.")
    ).toBeInTheDocument();
  });

  it("zeigt die richtige Anzahl defekter Geräte", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => [
          geraet,
          {
            ...geraet,
            id: "2",
            name: "Defekte Kamera",
            zustand: "defekt"
          }
        ]
      })
    );

    render(<StandortDetails standort={standort} onClose={vi.fn()} />);

    const gesamt = await screen.findByText("Geräte gesamt");

    expect(gesamt.parentElement).toHaveTextContent("2");

    const defekt = screen.getByText("Defekt", {
      selector: "p"
    });

    expect(defekt.parentElement).toHaveTextContent("1");
  });

  it("zeigt Fehler beim Laden der Geräte an", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockRejectedValue(new Error("Netzwerkfehler"))
    );

    render(<StandortDetails standort={standort} onClose={vi.fn()} />);

    expect(await screen.findByRole("alert")).toBeInTheDocument();
  });

  it("ermöglicht die Rückkehr zur Standortübersicht", () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(() => new Promise<Response>(() => {}))
    );

    const onClose = vi.fn();

    render(<StandortDetails standort={standort} onClose={onClose} />);

    fireEvent.click(
      screen.getByRole("button", {
        name: "Zurück zur Übersicht"
      })
    );

    expect(onClose).toHaveBeenCalledOnce();
  });
});
