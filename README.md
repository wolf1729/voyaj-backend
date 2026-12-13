# Voyaj Backend

Node.js Express backend for the Voyaj application, written in TypeScript and structured for Vercel deployment.

## Getting Started

### Prerequisites
- Node.js (v18 or later)
- npm

### Installation
1. Clone the repository.
2. Install dependencies:
   ```bash
   npm install
   ```

### Local Development
1. Start the development server, which restarts when a file changes:
   ```bash
   npm run dev
   ```
2. The server will be available at `http://localhost:3000`, or on the `PORT` set in `.env`.

### Scripts
| Command | What it does |
| --- | --- |
| `npm run dev` | Runs `src/index.ts` with [tsx](https://tsx.is) and restarts on changes. |
| `npm start` | Runs `src/index.ts` with tsx, without watching. |
| `npm run typecheck` | Type-checks the code with `tsc`. It writes no files. |
| `npm test` | Runs the tests in `test/` with Node's test runner. |
| `npm run lint` | Lints the code with ESLint. |
| `npm run gen-token -- [uid] [email]` | Prints a Firebase ID token for testing protected routes. |

The pre-commit hook lints the staged files and runs the type check.

### Writing TypeScript here
- Write relative imports with a `.js` extension, for example `import connectDB from "./config/db.js"`, even though the file is `db.ts`. Node resolves ES modules by their output name, and TypeScript, tsx and Vercel all map it back to the `.ts` file.
- Import types with `import type`, because `verbatimModuleSyntax` is on.
- `req.user` is typed in `src/middleware/authMiddleware.ts`. Keep type additions like this in a `.ts` file that the app imports: Vercel only checks files that are imported, so it does not see a standalone `.d.ts` file.

### Deployment to Vercel
Vercel detects the Express app in `src/index.ts`, compiles the TypeScript itself and needs no build script. A type error fails the deployment, so run `npm run typecheck` before you push.
1. Install the Vercel CLI: `npm i -g vercel`.
2. Run `vercel` in the root directory.

## Project Structure
- `src/`: Contains the main server entry point (`index.ts`).
- `test/`: Tests, run with `npm test`.
- `tsconfig.json`: TypeScript settings, used by `tsc`, tsx and Vercel.
- `vercel.json`: Vercel configuration for routing.
- `.env.example`: Template for environment variables.
