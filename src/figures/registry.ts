import { lazy, type ComponentType, type LazyExoticComponent } from "react";

/** One interactive figure per case study, loaded only when that case study is opened. */
export const figures: Partial<Record<string, LazyExoticComponent<ComponentType>>> = {
  queuezero: lazy(() => import("./queuezero/BookingRace")),
  ledgerly: lazy(() => import("./ledgerly/LedgerlyFigures")),
  pulseboard: lazy(() => import("./pulseboard/SchedulerFigure")),
  lifeline: lazy(() => import("./lifeline/RadiusFigure")),
};
