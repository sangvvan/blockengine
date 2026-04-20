var __defProp = Object.defineProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: !0 });
};

// node_modules/@remix-run/dev/dist/config/defaults/entry.server.node.tsx
var entry_server_node_exports = {};
__export(entry_server_node_exports, {
  default: () => handleRequest
});
import { PassThrough } from "node:stream";
import { createReadableStreamFromReadable } from "@remix-run/node";
import { RemixServer } from "@remix-run/react";
import * as isbotModule from "isbot";
import { renderToPipeableStream } from "react-dom/server";
import { jsxDEV } from "react/jsx-dev-runtime";
var ABORT_DELAY = 5e3;
function handleRequest(request, responseStatusCode, responseHeaders, remixContext, loadContext) {
  return isBotRequest(request.headers.get("user-agent")) || remixContext.isSpaMode ? handleBotRequest(
    request,
    responseStatusCode,
    responseHeaders,
    remixContext
  ) : handleBrowserRequest(
    request,
    responseStatusCode,
    responseHeaders,
    remixContext
  );
}
function isBotRequest(userAgent) {
  return userAgent ? "isbot" in isbotModule && typeof isbotModule.isbot == "function" ? isbotModule.isbot(userAgent) : "default" in isbotModule && typeof isbotModule.default == "function" ? isbotModule.default(userAgent) : !1 : !1;
}
function handleBotRequest(request, responseStatusCode, responseHeaders, remixContext) {
  return new Promise((resolve, reject) => {
    let shellRendered = !1, { pipe, abort } = renderToPipeableStream(
      /* @__PURE__ */ jsxDEV(
        RemixServer,
        {
          context: remixContext,
          url: request.url,
          abortDelay: ABORT_DELAY
        },
        void 0,
        !1,
        {
          fileName: "node_modules/@remix-run/dev/dist/config/defaults/entry.server.node.tsx",
          lineNumber: 66,
          columnNumber: 7
        },
        this
      ),
      {
        onAllReady() {
          shellRendered = !0;
          let body = new PassThrough(), stream = createReadableStreamFromReadable(body);
          responseHeaders.set("Content-Type", "text/html"), resolve(
            new Response(stream, {
              headers: responseHeaders,
              status: responseStatusCode
            })
          ), pipe(body);
        },
        onShellError(error) {
          reject(error);
        },
        onError(error) {
          responseStatusCode = 500, shellRendered && console.error(error);
        }
      }
    );
    setTimeout(abort, ABORT_DELAY);
  });
}
function handleBrowserRequest(request, responseStatusCode, responseHeaders, remixContext) {
  return new Promise((resolve, reject) => {
    let shellRendered = !1, { pipe, abort } = renderToPipeableStream(
      /* @__PURE__ */ jsxDEV(
        RemixServer,
        {
          context: remixContext,
          url: request.url,
          abortDelay: ABORT_DELAY
        },
        void 0,
        !1,
        {
          fileName: "node_modules/@remix-run/dev/dist/config/defaults/entry.server.node.tsx",
          lineNumber: 116,
          columnNumber: 7
        },
        this
      ),
      {
        onShellReady() {
          shellRendered = !0;
          let body = new PassThrough(), stream = createReadableStreamFromReadable(body);
          responseHeaders.set("Content-Type", "text/html"), resolve(
            new Response(stream, {
              headers: responseHeaders,
              status: responseStatusCode
            })
          ), pipe(body);
        },
        onShellError(error) {
          reject(error);
        },
        onError(error) {
          responseStatusCode = 500, shellRendered && console.error(error);
        }
      }
    );
    setTimeout(abort, ABORT_DELAY);
  });
}

// app/root.tsx
var root_exports = {};
__export(root_exports, {
  default: () => App,
  links: () => links,
  meta: () => meta
});
import {
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration
} from "@remix-run/react";
import { jsxDEV as jsxDEV2 } from "react/jsx-dev-runtime";
var links = () => [], meta = () => [
  { charset: "utf-8" },
  { name: "viewport", content: "width=device-width,initial-scale=1" },
  { title: "BlockEngine" },
  { name: "description", content: "Multi-lingual blog, albums, and forum" }
];
function App() {
  return /* @__PURE__ */ jsxDEV2("html", { lang: "en", children: [
    /* @__PURE__ */ jsxDEV2("head", { children: [
      /* @__PURE__ */ jsxDEV2(Meta, {}, void 0, !1, {
        fileName: "app/root.tsx",
        lineNumber: 24,
        columnNumber: 9
      }, this),
      /* @__PURE__ */ jsxDEV2(Links, {}, void 0, !1, {
        fileName: "app/root.tsx",
        lineNumber: 25,
        columnNumber: 9
      }, this)
    ] }, void 0, !0, {
      fileName: "app/root.tsx",
      lineNumber: 23,
      columnNumber: 7
    }, this),
    /* @__PURE__ */ jsxDEV2("body", { children: [
      /* @__PURE__ */ jsxDEV2(Outlet, {}, void 0, !1, {
        fileName: "app/root.tsx",
        lineNumber: 28,
        columnNumber: 9
      }, this),
      /* @__PURE__ */ jsxDEV2(ScrollRestoration, {}, void 0, !1, {
        fileName: "app/root.tsx",
        lineNumber: 29,
        columnNumber: 9
      }, this),
      /* @__PURE__ */ jsxDEV2(Scripts, {}, void 0, !1, {
        fileName: "app/root.tsx",
        lineNumber: 30,
        columnNumber: 9
      }, this)
    ] }, void 0, !0, {
      fileName: "app/root.tsx",
      lineNumber: 27,
      columnNumber: 7
    }, this)
  ] }, void 0, !0, {
    fileName: "app/root.tsx",
    lineNumber: 22,
    columnNumber: 5
  }, this);
}

// app/routes/_index.tsx
var index_exports = {};
__export(index_exports, {
  default: () => Index,
  loader: () => loader,
  meta: () => meta2
});
import * as React from "react";
import { Link } from "@remix-run/react";
import { json } from "@remix-run/node";

// app/lib/auth/cookies.ts
var SESSION_COOKIE_NAME = "blockengine_session";
function getSessionTokenFromRequest(request) {
  let cookieHeader = request.headers.get("Cookie");
  if (!cookieHeader)
    return null;
  let cookies = cookieHeader.split(";").map((c) => c.trim());
  for (let cookie of cookies) {
    let [name, value] = cookie.split("=");
    if (name === SESSION_COOKIE_NAME)
      return value;
  }
  return null;
}

// app/lib/db/client.ts
import { Pool } from "pg";

// app/lib/db/mock-client.ts
var mockStore = {
  users: [],
  posts: [],
  albums: [],
  comments: [],
  sessions: [],
  forum_channels: [
    { id: "1", slug: "general", name: "General Discussion", description: "General discussion and announcements" },
    { id: "2", slug: "ideas", name: "Ideas & Feature Requests", description: "Share your ideas and request new features" },
    { id: "3", slug: "support", name: "Support & Help", description: "Get help with issues and questions" },
    { id: "4", slug: "off-topic", name: "Off-Topic", description: "Off-topic conversations and jokes" }
  ],
  forum_threads: [],
  forum_posts: []
};
async function query(text, values) {
  await new Promise((resolve) => setTimeout(resolve, 50)), console.log("[MOCK DB]", text.substring(0, 50) + "...", values);
  let tableMatch = text.match(/FROM\s+(\w+)|INTO\s+(\w+)|UPDATE\s+(\w+)/i), tableName = (tableMatch?.[1] || tableMatch?.[2] || tableMatch?.[3] || "").toLowerCase(), rows = [];
  if (text.toUpperCase().includes("SELECT"))
    tableName in mockStore && (rows = mockStore[tableName] || [], text.includes("WHERE") && values && values.length > 0 && (text.includes("id = $1") ? rows = rows.filter((r) => r.id === values[0]) : text.includes("email = $1") ? rows = rows.filter((r) => r.email === values[0]) : text.includes("slug = $1") && (rows = rows.filter((r) => r.slug === values[0]))));
  else if (text.toUpperCase().includes("INSERT")) {
    let newRow = buildMockRow(text, values);
    tableName in mockStore && (mockStore[tableName].push(newRow), rows = [newRow]);
  } else
    text.toUpperCase().includes("UPDATE") ? tableName in mockStore && (rows = mockStore[tableName].slice(0, 1)) : text.toUpperCase().includes("DELETE") ? rows = [] : text.toUpperCase().includes("CREATE") && (rows = []);
  return {
    command: text.substring(0, 10),
    rowCount: rows.length,
    oid: 0,
    rows,
    fields: []
  };
}
function buildMockRow(text, values) {
  let row = {
    id: Math.random().toString(36).substring(7),
    created_at: /* @__PURE__ */ new Date()
  }, columnMatch = text.match(/\((.*?)\)\s*VALUES/i);
  return columnMatch && values && columnMatch[1].split(",").map((c) => c.trim().toLowerCase()).forEach((col, idx) => {
    values[idx] !== void 0 && (row[col] = values[idx]);
  }), row;
}

// app/lib/db/client.ts
var pool = null, useMockDb = !1;
function getPool() {
  if (!pool) {
    let databaseUrl = process.env.DATABASE_URL;
    if (!0 && (!databaseUrl || databaseUrl.startsWith("mock:")))
      return useMockDb = !0, console.warn("\u26A0\uFE0F  Using MOCK database (development mode). Data is not persisted."), null;
    if (!databaseUrl)
      throw new Error("DATABASE_URL environment variable is not set");
    try {
      pool = new Pool({
        connectionString: databaseUrl
      }), pool.on("error", (err) => {
        console.error("Database connection error:", err), console.warn("Falling back to mock database"), useMockDb = !0;
      });
    } catch (err) {
      return console.warn("Failed to connect to database, using mock:", err), useMockDb = !0, null;
    }
  }
  return pool;
}
async function query2(text, values) {
  if (useMockDb)
    return query(text, values);
  try {
    let pool2 = getPool();
    return pool2 ? pool2.query(text, values) : (useMockDb = !0, query(text, values));
  } catch (err) {
    return console.warn("Database query failed, using mock:", err), useMockDb = !0, query(text, values);
  }
}

// app/lib/auth/session.ts
import { randomBytes } from "crypto";
async function getSessionByToken(token) {
  try {
    return (await query2(
      "SELECT * FROM sessions WHERE token = $1 AND expires_at > NOW()",
      [token]
    )).rows[0] || null;
  } catch (error) {
    throw console.error("Error getting session by token:", error), error;
  }
}

// app/lib/db/users.ts
async function getUserById(userId) {
  try {
    return (await query2(
      "SELECT * FROM users WHERE id = $1",
      [userId]
    )).rows[0] || null;
  } catch (error) {
    throw console.error("Error looking up user by id:", error), error;
  }
}

// app/routes/_index.tsx
import { Fragment, jsxDEV as jsxDEV3 } from "react/jsx-dev-runtime";
var loader = async ({ request }) => {
  try {
    let sessionToken = getSessionTokenFromRequest(request);
    if (!sessionToken)
      return json({ user: null });
    let session = await getSessionByToken(sessionToken);
    if (!session)
      return json({ user: null });
    let user = await getUserById(session.user_id);
    return json({
      user: user ? { id: user.id, email: user.email, name: user.name } : null
    });
  } catch (error) {
    return console.error("Loader error:", error), json({ user: null });
  }
}, meta2 = () => [
  { title: "BlockEngine \u2014 Multi-lingual Content Platform" },
  {
    name: "description",
    content: "Create and share blog posts, photo albums, and community discussions."
  }
];
function Index() {
  let { user } = React.useContext(
    React.createContext({ user: null })
  );
  return /* @__PURE__ */ jsxDEV3("div", { className: "min-h-screen bg-white dark:bg-slate-900", children: [
    /* @__PURE__ */ jsxDEV3("nav", { className: "bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700", children: /* @__PURE__ */ jsxDEV3("div", { className: "max-w-6xl mx-auto px-6 py-4 flex justify-between items-center", children: [
      /* @__PURE__ */ jsxDEV3("h1", { className: "text-2xl font-bold text-slate-900 dark:text-slate-50", children: "BlockEngine" }, void 0, !1, {
        fileName: "app/routes/_index.tsx",
        lineNumber: 55,
        columnNumber: 11
      }, this),
      /* @__PURE__ */ jsxDEV3("div", { className: "space-x-4", children: user ? /* @__PURE__ */ jsxDEV3(Fragment, { children: [
        /* @__PURE__ */ jsxDEV3("span", { className: "text-slate-600 dark:text-slate-400", children: user.name }, void 0, !1, {
          fileName: "app/routes/_index.tsx",
          lineNumber: 76,
          columnNumber: 17
        }, this),
        /* @__PURE__ */ jsxDEV3(
          Link,
          {
            to: "/user/profile",
            className: "text-blue-600 dark:text-blue-400 hover:underline",
            children: "Profile"
          },
          void 0,
          !1,
          {
            fileName: "app/routes/_index.tsx",
            lineNumber: 79,
            columnNumber: 17
          },
          this
        )
      ] }, void 0, !0, {
        fileName: "app/routes/_index.tsx",
        lineNumber: 75,
        columnNumber: 15
      }, this) : /* @__PURE__ */ jsxDEV3(Fragment, { children: [
        /* @__PURE__ */ jsxDEV3(
          Link,
          {
            to: "/auth/login",
            className: "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-50",
            children: "Log In"
          },
          void 0,
          !1,
          {
            fileName: "app/routes/_index.tsx",
            lineNumber: 61,
            columnNumber: 17
          },
          this
        ),
        /* @__PURE__ */ jsxDEV3(
          Link,
          {
            to: "/auth/register",
            className: "bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700",
            children: "Sign Up"
          },
          void 0,
          !1,
          {
            fileName: "app/routes/_index.tsx",
            lineNumber: 67,
            columnNumber: 17
          },
          this
        )
      ] }, void 0, !0, {
        fileName: "app/routes/_index.tsx",
        lineNumber: 60,
        columnNumber: 15
      }, this) }, void 0, !1, {
        fileName: "app/routes/_index.tsx",
        lineNumber: 58,
        columnNumber: 11
      }, this)
    ] }, void 0, !0, {
      fileName: "app/routes/_index.tsx",
      lineNumber: 54,
      columnNumber: 9
    }, this) }, void 0, !1, {
      fileName: "app/routes/_index.tsx",
      lineNumber: 53,
      columnNumber: 7
    }, this),
    /* @__PURE__ */ jsxDEV3("div", { className: "max-w-6xl mx-auto px-6 py-24 text-center", children: [
      /* @__PURE__ */ jsxDEV3("h2", { className: "text-5xl font-bold text-slate-900 dark:text-slate-50 mb-6", children: "Share Your Stories" }, void 0, !1, {
        fileName: "app/routes/_index.tsx",
        lineNumber: 93,
        columnNumber: 9
      }, this),
      /* @__PURE__ */ jsxDEV3("p", { className: "text-xl text-slate-600 dark:text-slate-400 mb-12 max-w-2xl mx-auto", children: "Create multi-lingual blog posts, share photo albums, and discuss with our community. All in one platform." }, void 0, !1, {
        fileName: "app/routes/_index.tsx",
        lineNumber: 96,
        columnNumber: 9
      }, this),
      user ? /* @__PURE__ */ jsxDEV3("div", { className: "space-x-4", children: /* @__PURE__ */ jsxDEV3(
        Link,
        {
          to: "/user/profile",
          className: "inline-block bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 font-medium",
          children: "Go to Profile"
        },
        void 0,
        !1,
        {
          fileName: "app/routes/_index.tsx",
          lineNumber: 118,
          columnNumber: 13
        },
        this
      ) }, void 0, !1, {
        fileName: "app/routes/_index.tsx",
        lineNumber: 117,
        columnNumber: 11
      }, this) : /* @__PURE__ */ jsxDEV3("div", { className: "space-x-4", children: [
        /* @__PURE__ */ jsxDEV3(
          Link,
          {
            to: "/auth/register",
            className: "inline-block bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 font-medium",
            children: "Get Started"
          },
          void 0,
          !1,
          {
            fileName: "app/routes/_index.tsx",
            lineNumber: 103,
            columnNumber: 13
          },
          this
        ),
        /* @__PURE__ */ jsxDEV3(
          Link,
          {
            to: "/auth/login",
            className: "inline-block border border-slate-300 dark:border-slate-600 text-slate-900 dark:text-slate-50 px-8 py-3 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 font-medium",
            children: "Log In"
          },
          void 0,
          !1,
          {
            fileName: "app/routes/_index.tsx",
            lineNumber: 109,
            columnNumber: 13
          },
          this
        )
      ] }, void 0, !0, {
        fileName: "app/routes/_index.tsx",
        lineNumber: 102,
        columnNumber: 11
      }, this)
    ] }, void 0, !0, {
      fileName: "app/routes/_index.tsx",
      lineNumber: 92,
      columnNumber: 7
    }, this),
    /* @__PURE__ */ jsxDEV3("div", { className: "bg-slate-50 dark:bg-slate-800 py-24", children: /* @__PURE__ */ jsxDEV3("div", { className: "max-w-6xl mx-auto px-6", children: [
      /* @__PURE__ */ jsxDEV3("h3", { className: "text-3xl font-bold text-slate-900 dark:text-slate-50 mb-12 text-center", children: "Features" }, void 0, !1, {
        fileName: "app/routes/_index.tsx",
        lineNumber: 131,
        columnNumber: 11
      }, this),
      /* @__PURE__ */ jsxDEV3("div", { className: "grid md:grid-cols-3 gap-8", children: [
        /* @__PURE__ */ jsxDEV3("div", { className: "bg-white dark:bg-slate-700 p-8 rounded-lg", children: [
          /* @__PURE__ */ jsxDEV3("h4", { className: "text-xl font-bold text-slate-900 dark:text-slate-50 mb-4", children: "\u{1F4DD} Blog Posts" }, void 0, !1, {
            fileName: "app/routes/_index.tsx",
            lineNumber: 136,
            columnNumber: 15
          }, this),
          /* @__PURE__ */ jsxDEV3("p", { className: "text-slate-600 dark:text-slate-400", children: "Write and share blog posts in English and Vietnamese with automatic translation." }, void 0, !1, {
            fileName: "app/routes/_index.tsx",
            lineNumber: 139,
            columnNumber: 15
          }, this)
        ] }, void 0, !0, {
          fileName: "app/routes/_index.tsx",
          lineNumber: 135,
          columnNumber: 13
        }, this),
        /* @__PURE__ */ jsxDEV3("div", { className: "bg-white dark:bg-slate-700 p-8 rounded-lg", children: [
          /* @__PURE__ */ jsxDEV3("h4", { className: "text-xl font-bold text-slate-900 dark:text-slate-50 mb-4", children: "\u{1F5BC}\uFE0F Photo Albums" }, void 0, !1, {
            fileName: "app/routes/_index.tsx",
            lineNumber: 145,
            columnNumber: 15
          }, this),
          /* @__PURE__ */ jsxDEV3("p", { className: "text-slate-600 dark:text-slate-400", children: "Create and organize photo albums with captions and community discussions." }, void 0, !1, {
            fileName: "app/routes/_index.tsx",
            lineNumber: 148,
            columnNumber: 15
          }, this)
        ] }, void 0, !0, {
          fileName: "app/routes/_index.tsx",
          lineNumber: 144,
          columnNumber: 13
        }, this),
        /* @__PURE__ */ jsxDEV3("div", { className: "bg-white dark:bg-slate-700 p-8 rounded-lg", children: [
          /* @__PURE__ */ jsxDEV3("h4", { className: "text-xl font-bold text-slate-900 dark:text-slate-50 mb-4", children: "\u{1F4AC} Forum" }, void 0, !1, {
            fileName: "app/routes/_index.tsx",
            lineNumber: 154,
            columnNumber: 15
          }, this),
          /* @__PURE__ */ jsxDEV3("p", { className: "text-slate-600 dark:text-slate-400", children: "Join community channels and participate in discussions about your interests." }, void 0, !1, {
            fileName: "app/routes/_index.tsx",
            lineNumber: 157,
            columnNumber: 15
          }, this)
        ] }, void 0, !0, {
          fileName: "app/routes/_index.tsx",
          lineNumber: 153,
          columnNumber: 13
        }, this)
      ] }, void 0, !0, {
        fileName: "app/routes/_index.tsx",
        lineNumber: 134,
        columnNumber: 11
      }, this)
    ] }, void 0, !0, {
      fileName: "app/routes/_index.tsx",
      lineNumber: 130,
      columnNumber: 9
    }, this) }, void 0, !1, {
      fileName: "app/routes/_index.tsx",
      lineNumber: 129,
      columnNumber: 7
    }, this)
  ] }, void 0, !0, {
    fileName: "app/routes/_index.tsx",
    lineNumber: 51,
    columnNumber: 5
  }, this);
}

// server-assets-manifest:@remix-run/dev/assets-manifest
var assets_manifest_default = { entry: { module: "/build/entry.client-Q2ZI4ABK.js", imports: ["/build/_shared/chunk-O4BRYNJ4.js", "/build/_shared/chunk-AOODULMW.js", "/build/_shared/chunk-XGOTYLZ5.js", "/build/_shared/chunk-U4FRFQSK.js", "/build/_shared/chunk-7M6SC7J5.js", "/build/_shared/chunk-4NXHODG5.js", "/build/_shared/chunk-UWV35TSL.js", "/build/_shared/chunk-PNG5AS42.js"] }, routes: { root: { id: "root", parentId: void 0, path: "", index: void 0, caseSensitive: void 0, module: "/build/root-5RQWY24S.js", imports: void 0, hasAction: !1, hasLoader: !1, hasClientAction: !1, hasClientLoader: !1, hasErrorBoundary: !1 }, "routes/_index": { id: "routes/_index", parentId: "root", path: void 0, index: !0, caseSensitive: void 0, module: "/build/routes/_index-Y2IFODFV.js", imports: void 0, hasAction: !1, hasLoader: !0, hasClientAction: !1, hasClientLoader: !1, hasErrorBoundary: !1 } }, version: "f425a17b", hmr: { runtime: "/build/_shared/chunk-4NXHODG5.js", timestamp: 1776669932296 }, url: "/build/manifest-F425A17B.js" };

// server-entry-module:@remix-run/dev/server-build
var mode = "development", assetsBuildDirectory = "public/build", future = { v3_fetcherPersist: !0, v3_relativeSplatPath: !0, v3_throwAbortReason: !0, v3_routeConfig: !1, v3_singleFetch: !1, v3_lazyRouteDiscovery: !0, unstable_optimizeDeps: !1 }, publicPath = "/build/", entry = { module: entry_server_node_exports }, routes = {
  root: {
    id: "root",
    parentId: void 0,
    path: "",
    index: void 0,
    caseSensitive: void 0,
    module: root_exports
  },
  "routes/_index": {
    id: "routes/_index",
    parentId: "root",
    path: void 0,
    index: !0,
    caseSensitive: void 0,
    module: index_exports
  }
};
export {
  assets_manifest_default as assets,
  assetsBuildDirectory,
  entry,
  future,
  mode,
  publicPath,
  routes
};
//# sourceMappingURL=index.js.map
