# Recalculator

Recalculator previews arithmetic as you type. Submit an expression to save it, then reuse a previous expression or result from history.

## Development

Use Node 24 and run `npm ci` followed by `npm run dev`. Run `npm test` for Vitest and React Testing Library, `npm run lint` for ESLint, and `npm run build` to typecheck the app and tests and create the production bundle.

## Continuous integration

GitHub Actions runs two checks on pull requests and pushes to `master`. You can also run CI manually from the Actions tab.

- `verify` installs locked dependencies, requires warning-free ESLint and runs the tests with coverage, then typechecks and builds the app.
- `dependency-audit` runs `npm audit --include=dev --audit-level=high` against the lockfile. It reports all severities and fails on high or critical findings, including development dependencies.

### Coverage

Run `npm run test:coverage` to check all TypeScript and TSX sources under `src/`. Vitest reports totals in the terminal and writes a browsable report to `coverage/index.html`. CI requires 100% line and function coverage, 99% statement coverage and 98% branch coverage across the app.

Dependabot groups ESLint, Vite and Vitest with their companion packages. Keep Vitest and its V8 coverage provider on matching versions.

## Expressions and history

The evaluator accepts decimal numbers, scientific notation, parentheses, unary signs, and the operators `+`, `-`, `*`, `/`, `%` (remainder) and `**` (power). Powers associate right to left. Use `(-2)**2` to square a negative number. Inputs are limited to 1,024 characters and 64 nested parsing steps. Incomplete expressions, JavaScript code and non-finite results cannot be submitted.

History uses the existing `recalculatorState` localStorage key. On load, the calculator recomputes the preview from the draft. If stored data is malformed, it shows recoverable entries and leaves the original data untouched. Changes then last only for the current session. A storage warning also appears if browser writes fail.

## State and events

`App` owns one `useCalculator` instance. Its reducer handles editing, saving and deleting. The form and list receive their data and commands directly through props. Overhead’s typed provider shares the calculator’s event bus through React Context. Calculator state stays in the reducer.

Submitting a valid calculation or selecting **Use Result** or **Use Expression** publishes `input:focus`. The form subscribes and focuses its own input. The React hooks expose only focus requests. Use `onSaved` for saved calculations so listener errors stay isolated.

Each calculator owns an Overhead core bus. The hook returns `onSaved(listener)`, which returns an unsubscribe function. The listener receives a frozen snapshot of the accepted calculation. The event runs after dispatch, before React necessarily commits the render or persists history. Read the snapshot for the submitted values.

`onSaved` wraps each listener with `isolate()` from `overhead-js/isolate`. If a listener throws or returns a promise that rejects, Recalculator logs the error and other listeners still run. Return the promise from asynchronous listeners so the wrapper can report failures. Unsubscribing or unmounting stops future calls. Pending work can still report errors.

The calculator has no built-in plugins. Its state, preview and persistence work without subscribers.
