import { createContext, useContext } from "react";

export type PaletteState = { open: boolean; setOpen(v: boolean): void };

export const PaletteContext = createContext<PaletteState>({ open: false, setOpen: () => {} });

export const usePalette = () => useContext(PaletteContext);
