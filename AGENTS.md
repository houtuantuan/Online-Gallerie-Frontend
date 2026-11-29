# Repository Guidelines

## Project structure

- `src/index.js` sets up React, Redux, and hash routing. `src/App.js` defines the routes and shared page layout. Preserve hash routing and the GitHub Pages base path when changing navigation.
- `src/components/` contains the homepage, gallery, search, and profile. Sign-in and sign-up live in `loginComps/`, and drawing controls live in `canvasComponents/` with helpers in `src/canvasutils/`.
- `src/redux/` contains the store and slices. Shared API and session code lives in `src/utils/`. Styles, themes, and assets live in `src/css/`, `src/muiutils/`, `src/assets/`, and `src/fonts/`. The HTML entry point is `public/index.html`.

## Build, test, and development

- `npm ci` installs dependencies from the lockfile.
- `npm start` runs the development server at `http://localhost:3000`.
- `npm test` runs Jest in watch mode. Use `CI=true npm test -- --watchAll=false --runInBand` for a one-off run.
- `npm run build` creates the production bundle in `build/`. The build also reports ESLint warnings.

Set `REACT_APP_BLOG_API` in a local `.env` to point at the gallery backend. Keep API keys and database credentials on the backend. Create React App embeds `REACT_APP_*` values in the browser bundle.

## Coding style

Use two-space indentation for new JavaScript and JSX. Use PascalCase for React components and their files, camelCase for helpers, and `use` prefixes for hooks. Follow nearby code for quotes and semicolons. Use the existing Create React App ESLint rules and shared Material UI theme. Preserve descriptive headings, accessible control labels, and visible keyboard focus when editing UI.

## Testing

Use Jest and React Testing Library. Place `*.test.js` files beside the code they cover and mock backend requests. Cover user-visible behavior for changes to routing, search, or sessions. The repo defines no coverage threshold.

## Commits and pull requests

Recent commits use both plain summaries and scoped prefixes such as `feat(home): add semantic search examples`. Prefer a short, imperative summary. In pull requests, describe what changed and how you verified it, link the relevant issue when available, and include screenshots for visible UI changes.
