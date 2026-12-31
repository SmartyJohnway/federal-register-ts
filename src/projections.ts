/** Compatibility alias: 2.0 root methods have the same wire-honest projections. */
import type { FederalRegisterClient } from "./core/client";
export type * from "./services/observed-models";
export function observedProjections(client: FederalRegisterClient): FederalRegisterClient { return client; }
