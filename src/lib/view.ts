import type { CaideScenario } from "./scenario";

export type ViewState = "loading" | "empty" | "error" | "offline" | "success";

export function resolveViewState(options: {
  scenario: CaideScenario | null;
  isLoading: boolean;
  isError: boolean;
  hasData: boolean;
  isEmpty: boolean;
}): ViewState {
  const { scenario, isLoading, isError, hasData, isEmpty } = options;

  if (scenario === "loading") return "loading";
  if (scenario === "empty") return "empty";
  if (scenario === "error") return "error";
  if (scenario === "offline") return "offline";
  if (scenario === "success") return "success";

  if (isLoading) return "loading";
  if (isError) return hasData ? "offline" : "error";
  if (!hasData) return "empty";
  if (isEmpty) return "empty";
  return "success";
}
