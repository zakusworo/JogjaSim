/**
 * Runs a landmark builder written as a generator. Upstream (JakSim e3985e71) imports this file but never
 * committed it. The steps run back to back, because the region tag on `ctx` is only valid during one call.
 */
export function runRegionalSlices(ctx, steps) {
  while (!steps.next().done);
}
