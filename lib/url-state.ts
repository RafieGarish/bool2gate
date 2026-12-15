import { defaultSource } from "./logic/examples";
import { defaultOptions, limits, type Options } from "./logic/types";

export interface WorkbenchState {
  source: string;
  options: Options;
}

export function readState(params: URLSearchParams): WorkbenchState {
  const notation = params.get("n");
  const flags = params.get("o")?.split(",") ?? [];
  return {
    source: (params.get("f") ?? defaultSource).slice(0, limits.characters + 1),
    options: {
      notation: notation === "logic" || notation === "overbar" ? notation : defaultOptions.notation,
      maxFanIn: flags.includes("2") ? 2 : flags.includes("3") ? 3 : defaultOptions.maxFanIn,
      shareNot: !flags.includes("separate"),
      mergeInverted: flags.includes("merge"),
      showGateLabels: !flags.includes("unlabeled"),
    },
  };
}

export function writeState(params: URLSearchParams, { source, options }: WorkbenchState, explicit = false) {
  if (explicit || source !== defaultSource) params.set("f", source);
  else params.delete("f");

  if (explicit || options.notation !== defaultOptions.notation) params.set("n", options.notation);
  else params.delete("n");

  const flags = [
    options.maxFanIn !== defaultOptions.maxFanIn && options.maxFanIn,
    !options.shareNot && "separate", options.mergeInverted && "merge", !options.showGateLabels && "unlabeled",
  ].filter(Boolean).join(",");
  if (explicit || flags) params.set("o", flags);
  else params.delete("o");
  return params;
}
