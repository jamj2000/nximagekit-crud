---
compatibility: OpenCode; Next.js 16.x; React 19.3.x; TypeScript
description: Refactor and modernize Next.js App Router applications
  using React 19.3 and React Compiler. Use when simplifying useMemo,
  useCallback, React.memo, Context providers, Server/Client Component
  boundaries, or reviewing React performance patterns.
name: react-modernization
---

# React Modernization: Next.js 16 + React 19.3 + React Compiler

## Mission

Refactor existing React and Next.js code to be simpler, correct,
maintainable, and aligned with the versions and compiler configuration
actually present in the repository.

Prefer the simplest implementation that preserves behavior. Do not
perform broad rewrites, speculative optimizations, or version upgrades
unless explicitly requested.

## 1. Inspect before changing

Before editing:

1.  Read `package.json`, the lockfile, `next.config.*`, `tsconfig.json`,
    ESLint configuration, and relevant project instructions
    (`AGENTS.md`, `CONTRIBUTING.md`, README, etc.).
2.  Confirm the installed versions of `next`, `react`, `react-dom`,
    TypeScript, and `babel-plugin-react-compiler` (if present). Do not
    assume the user's stated versions match the repository.
3.  Confirm whether React Compiler is enabled in the actual Next.js
    configuration. Do not enable, disable, or reconfigure it unless
    asked.
4.  Inspect the target files and their callers, consumers, tests, and
    import boundaries before changing public component or hook APIs.
5.  Identify whether each file is a Server Component or Client
    Component. In the App Router, files are Server Components by default
    unless they are inside a client module graph initiated by
    `"use client"`.
6.  Establish the existing behavior and run the narrowest relevant tests
    or checks before editing when practical.

If the repository does not match the versions or assumptions in this
skill, follow the repository and installed package documentation. State
the discrepancy rather than applying unsupported APIs.

## 2. React Compiler and manual memoization

When React Compiler is enabled and correctly configured, it can
automatically memoize values, functions, and component work where safe.
Therefore, manual memoization should not be added by default.

### `useMemo`

Consider removing `useMemo` when it only: - caches a cheap
calculation; - stabilizes an object or array solely to avoid child
renders; - wraps a value that React Compiler can safely optimize; - adds
indirection without a measured performance benefit.

Keep it when there is a concrete reason, such as: - a measured expensive
calculation where explicit caching is still justified; - an API or
third-party integration with a documented referential-identity
requirement; - a semantic requirement explicitly documented by the code
or library (not merely a hope of preventing renders).

Do not use `useMemo` to make code correct, to hide impure calculations,
or to manage side effects. Move side effects to the appropriate event
handler or Effect.

### `useCallback`

Consider removing `useCallback` when it only: - stabilizes ordinary
event handlers; - passes a callback to a component without a real
identity requirement; - exists solely to support a `useMemo` or
`React.memo` optimization that is also being removed.

Keep it when a consumer explicitly relies on stable function identity,
for example a third-party API, subscription lifecycle, or a memoization
boundary that remains necessary and has been verified.

### `React.memo`

Consider removing `React.memo` when it is only a manual performance
optimization made redundant by React Compiler. Keep it only when there
is a demonstrated reason or a documented integration requirement.

### Important constraints

-   Do not mechanically delete every `useMemo`, `useCallback`, or
    `React.memo`.
-   Do not change dependency arrays blindly.
-   Do not suppress `react-hooks/*` or React Compiler diagnostics to
    make a refactor pass.
-   Do not change state, Effects, event timing, or data flow merely to
    reduce hook count.
-   Never introduce mutation or impure render logic.
-   Respect the Rules of React and the Rules of Hooks.
-   Treat compiler diagnostics as actionable evidence. If the compiler
    skips a component or hook, investigate why instead of assuming it is
    optimized.

## 3. React 19.3 Context in Server Components

React 19.3 supports rendering a Context object directly as a provider
from a Server Component, provided that the Context object is imported
from a module marked `"use client"`.

This is distinct from creating a Context in a Server Component, which is
not supported.

### Preferred pattern when the provider is only a pass-through

Client module:

``` tsx
"use client";

import { createContext } from "react";

export type User = {
  id: string;
  name: string;
};

export const UserContext = createContext<User | null>(null);
```

Server Component:

``` tsx
import { UserContext } from "./user-context";

export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();

  return <UserContext value={user}>{children}</UserContext>;
}
```

In this case, a client-side `UserProvider` wrapper that only forwards
`value` and `children` can usually be removed.

### Keep a Client Component provider when it has real client behavior

Keep a dedicated provider component if it: - owns client state
(`useState`, `useReducer`); - uses Effects, browser APIs, event
handlers, or client-only hooks; - derives or updates the context value
on the client; - coordinates subscriptions or client lifecycle; -
performs meaningful logic beyond forwarding a value.

Do not move client behavior into a Server Component.

### Context rules

-   The module that calls `createContext` must be a Client Component
    module (`"use client"`).
-   A Server Component may import that Context and render
    `<SomeContext value={...}>` under React 19.3.
-   A Server Component must not call `createContext`, `useContext`, or
    client-only hooks.
-   Client Components below the provider may consume the value with
    `useContext(SomeContext)` or React's `use(SomeContext)` where
    appropriate.
-   Context does not become a mechanism for Server Components to consume
    values from a provider. Server Components cannot read client
    Context.
-   Keep provider placement as deep as practical so static Server
    Component regions remain outside the client context boundary.
-   Verify that values passed from Server to Client are serializable
    according to React Server Components rules. Do not pass database
    clients, class instances, request objects, or arbitrary server-only
    functions as context values.
-   Do not assume this React 19.3 capability exists in earlier React
    versions. Check the installed version and official docs.

## 4. Server and Client Component boundaries

Prefer Server Components for: - data fetching and access to server-only
resources; - reading secrets and environment variables on the server; -
static or non-interactive UI; - composing pages and layouts.

Use Client Components only where needed for: - state and
interactivity; - event handlers; - Effects and browser APIs; -
client-only hooks and libraries.

When refactoring: - Remove `"use client"` only after checking the entire
module dependency graph and all APIs used by the file. - Keep client
entry points narrow. Avoid turning a whole page or layout into a Client
Component just to support one interactive widget. - Pass Server-rendered
`children` or other supported props into Client Components where that
keeps the client boundary smaller. - Do not import server-only modules
into client module graphs. - Do not move data fetching to the browser
solely to avoid a provider wrapper. - Preserve streaming, Suspense,
loading, error, and route behavior.

## 5. Safe refactoring workflow

For each change:

1.  Explain briefly what is redundant and why it is safe to simplify.
2.  Make a small, focused edit.
3.  Preserve component props, exported names, accessibility behavior,
    and runtime semantics unless an API change is explicitly requested.
4.  Update tests only when behavior or public contracts genuinely
    change.
5.  Run relevant checks after editing:
    -   type checking (use the repository's script or `npx tsc --noEmit`
        if appropriate);
    -   ESLint (use the repository's configured command);
    -   focused unit/integration tests;
    -   production build when the scope warrants it.
6.  Review the diff for accidental changes, removed dependencies,
    altered Effect behavior, or widened Client Component boundaries.
7.  Report any checks that could not be run. Never claim a check passed
    unless it actually ran successfully.

Do not run destructive commands, reset user changes, rewrite lockfiles,
or install/update packages unless explicitly authorized.

## 6. What not to do

-   Do not refactor unrelated files just because they look old.
-   Do not replace every Context with props, a state library, or another
    abstraction without a concrete reason.
-   Do not create custom hooks that only rename one hook call.
-   Do not add memoization preemptively.
-   Do not remove memoization used by an external library without
    checking its contract.
-   Do not convert Server Components to Client Components for
    convenience.
-   Do not assume a component is a Server Component based only on its
    filename.
-   Do not make claims based on a different React or Next.js version.
-   Do not change business logic, API contracts, caching, authorization,
    or data-fetching semantics as part of a cleanup.

## 7. Expected response

When the task is complete, summarize:

-   files changed;
-   redundant memoization removed and any memoization intentionally
    retained;
-   Context provider wrappers removed or retained, with reasons;
-   Server/Client boundary changes;
-   commands run and their actual results;
-   remaining risks, skipped checks, or follow-up work.

If the code is already appropriate, say so and avoid unnecessary edits.

## 8. Official references

Use documentation matching the installed versions. Prefer these primary
sources:

-   React 19.3 release notes:
    https://react.dev/blog/2026/09/09/react-19-3
-   React Compiler: https://react.dev/learn/react-compiler
-   React Compiler configuration:
    https://react.dev/reference/react-compiler/compilationMode
-   React Server Components:
    https://react.dev/reference/rsc/server-components
-   React `createContext`:
    https://react.dev/reference/react/createContext
-   Next.js React Compiler:
    https://nextjs.org/docs/app/api-reference/config/next-config-js/reactCompiler
-   Next.js Server and Client Components:
    https://nextjs.org/docs/app/getting-started/server-and-client-components
-   OpenCode Skills: https://opencode.ai/docs/skills/

If a reference URL has moved, locate the current official documentation
rather than relying on outdated examples.
