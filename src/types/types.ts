export interface Kategorie {
  id: string;
  name: string;
  farbe: string;
}

export interface Geraet {
  id: string;
  name: string;
  beschreibung: string;
  inventarnummer: string;
  zustand: string;
  max_ausleihdauer_tage: number;
  standort_id: string;
  kategorien: Kategorie[];
}

export interface Standort {
  id: string;
  name: string;
  gebaeude: string;
  ansprechperson_id: string;
  ansprechperson: string;
}

export interface Person {
  id: string;
  name: string;
  email: string;
  gruppe: "studierende" | "mitarbeitende";
}

export interface Reservierung {
  id: string;
  geraet_id: string;
  person_id: string;
  startzeit: string;
  endzeit: string;
  status: "reserviert" | "ausgegeben" | "zurueckgegeben" | "storniert";
  notiz: string;
  tatsaechlich_zurueckgegeben_am: string | null;
  ist_ueberfaellig: boolean;
  ist_betroffen: boolean;
  geraet_name: string;
  geraet_zustand: string;
}
