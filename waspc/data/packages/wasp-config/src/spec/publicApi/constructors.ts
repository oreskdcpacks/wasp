import type { Action, Page, Query, Route, TsAppSpec } from "./tsAppSpec.js";

export function app(input: Omit<TsAppSpec, "kind">): TsAppSpec {
  return { kind: "app", ...input };
}

export function page(
  component: Page["component"],
  config?: Pick<Page, "authRequired">,
): Page {
  return { kind: "page", component, ...config };
}

export function route(path: Route["path"], page: Route["page"]): Route {
  return { kind: "route", path, page };
}

export function query(
  fn: Query["fn"],
  config?: Pick<Query, "entities" | "auth">,
): Query {
  return { kind: "query", fn, ...config };
}

export function action(
  fn: Action["fn"],
  config?: Pick<Action, "entities" | "auth">,
): Action {
  return { kind: "action", fn, ...config };
}
