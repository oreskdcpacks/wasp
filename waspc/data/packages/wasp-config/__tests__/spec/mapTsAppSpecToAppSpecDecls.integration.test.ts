import { describe, expect, test } from "vitest";
import * as AppSpec from "../../src/appSpec.js";
import { mapTsAppSpecToAppSpecDecls } from "../../src/spec/mapTsAppSpecToAppSpecDecls.js";
import { app, page, query, route } from "../../src/spec/publicApi/index.js";

describe("mapTsAppSpecToAppSpecDecls", () => {
  test("maps an app with a page, a route and a query to AppSpec.Decl[]", () => {
    const spec = app({
      name: "TodoApp",
      wasp: { version: "^0.16.3" },
      title: "Todo",
      parts: [
        page({ importDefault: "HomePage", from: "@src/Home" }),
        route("/about", { import: "AboutPage", from: "@src/About" }),
        query(
          { import: "getTasks", from: "@src/operations" },
          { entities: ["Task"] },
        ),
      ],
    });

    const decls = mapTsAppSpecToAppSpecDecls(spec, ["Task"]);

    const expected: AppSpec.Decl[] = [
      {
        declType: "App",
        declName: "TodoApp",
        declValue: {
          wasp: { version: "^0.16.3" },
          title: "Todo",
          head: undefined,
          auth: undefined,
          server: undefined,
          client: undefined,
          db: undefined,
          emailSender: undefined,
          webSocket: undefined,
        },
      },
      {
        declType: "Page",
        declName: "HomePage",
        declValue: {
          component: { kind: "default", name: "HomePage", path: "@src/Home" },
          authRequired: undefined,
        },
      },
      {
        declType: "Page",
        declName: "AboutPage",
        declValue: {
          component: { kind: "named", name: "AboutPage", path: "@src/About" },
          authRequired: undefined,
        },
      },
      {
        declType: "Route",
        declName: "AboutRoute",
        declValue: {
          path: "/about",
          to: { name: "AboutPage", declType: "Page" },
          prerender: undefined,
          lazy: undefined,
        },
      },
      {
        declType: "Query",
        declName: "getTasks",
        declValue: {
          fn: { kind: "named", name: "getTasks", path: "@src/operations" },
          entities: [{ name: "Task", declType: "Entity" }],
          auth: undefined,
        },
      },
    ];

    expect(decls).toEqual(expected);
  });

  test("dedups a page referenced both explicitly and via a route shorthand", () => {
    const aboutPage = page({ import: "AboutPage", from: "@src/About" });
    const spec = app({
      name: "TodoApp",
      wasp: { version: "^0.16.3" },
      title: "Todo",
      parts: [aboutPage, route("/about", aboutPage)],
    });

    const decls = mapTsAppSpecToAppSpecDecls(spec, []);

    const pageNames = decls
      .filter((d) => d.declType === "Page")
      .map((d) => d.declName);
    expect(pageNames).toEqual(["AboutPage"]);
  });

  test("throws when the same page name is produced with differing configs", () => {
    const spec = app({
      name: "TodoApp",
      wasp: { version: "^0.16.3" },
      title: "Todo",
      parts: [
        page(
          { import: "AboutPage", from: "@src/About" },
          { authRequired: true },
        ),
        route("/about", { import: "AboutPage", from: "@src/About" }),
      ],
    });

    expect(() => mapTsAppSpecToAppSpecDecls(spec, [])).toThrow(
      /Conflicting configs for page "AboutPage"/,
    );
  });

  // TODO: duplicate query name → throw.
  // TODO: duplicate route name → throw (distinct paths can still derive the same name).
});
