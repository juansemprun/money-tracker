# In-memory demo data (no backend, no MongoDB)

## Specs
- S1: "Me quiero quitar el dolor de cabeza de tener la base de datos activa" — the deployed app must not depend on MongoDB Atlas or any backend; server/ stays in the repo but unused by the demo.
- S2: "esos datos no tienen que venir de mongo, tienen que estar 'hardcodeados' en el proyecto" — seed data lives in the client project, regenerated identically on every load.
- S3: "la app sea aun funcional que puedas añadir, eliminar, editar etc, pero cuando refresques todo vuelva con los datos de antes" — full CRUD works in-session; a page refresh restores the exact seed state.
- S4: "La idea es que sea una app para mostrar, quizas que haya un banner que diga eso claramente" — a persistent banner clearly states this is a demo app with non-persistent data.
- S5: "podemos cambiar el form inicial con el banner que diga que es una app de demostracion y que simplemente le de al boton de acceder y lo lleve al dashboard" — the login screen becomes a demo notice with a single "Access demo" button leading straight to the dashboard; no username/password form, no signup.

## Tasks
- T1 (S2) inline, commit 02da630 — Seed data module: deterministic in-memory dataset (user, currencies, account types, accounts, categories, ~6 months of transactions) mirroring demo.service.js shapes.
- T2 (S2,S3) inline, commit 02da630 — The 8 client services now delegate to client/src/data/store.js (same response.data shapes, populated account/category/currency refs, client-side balance math preserved).
- T3 (S5) inline, commit 60a27fe — Login screen is now a demo notice (LogInForm.js rewritten) with a single "Access demo" button → dashboard; signup route removed; login/signup reject (closed).
- T4 (S3,S4) inline, commit 60a27fe — Persistent DemoBanner fixed at the bottom of the authenticated app.
- T5 (S1) inline, commit cfc0bc4 — client/vercel.json SPA rewrites for static deploy; no REACT_APP_API_URL anywhere in client.
- T6 (S3,S4) inline — Verified: `npm run build` exit 0; 12/12 jest tests in src/data/store.test.js (CRUD flows, populated shapes, refresh reset via jest.resetModules); static build served and main bundle contains the store. Slice boundary note: 715 lines in the first commit (store+services are one behavior unit).

## Log
- L1: "hola, no recuerdo en que quedamos. Pero quiero hacer algunos cambios en este proyecto. Ahora mismo funciona con una base de datos de mongodb conectada con mongo atlas. Me quiero quitar el dolor de cabeza de tener la base de datos activa. Creo que me gustaría usar datos que esten ya en la app, que la app sea aun funcional que puedas añadir, eliminar, editar etc, pero cuando refresques todo vuelva con los datos de antes. La idea es que sea una app para mostrar, quizas que haya un banner que diga eso claramente. Antes de hacer cualquier cosa primero crea una rama y desde ahi trabajamos"
- L2: clarification — the app will be deployed publicly as a showcase; data hardcoded in the project (frontend), not from mongo; CRUD works for testing but nothing persists; refresh restores seed; login screen becomes demo banner + access button.
- L3: decision — data lives in the frontend (in-memory store); Vercel static deploy; server/ left intact but unused. mongodb-memory-server rejected.
- L4: implemented on feat/in-memory-demo-data — commits 02da630 (store+services, 715 lines), 60a27fe (demo access screen + banner), cfc0bc4 (static deploy config), 1913c7a (this doc). Verification: production build exit 0; store.test.js 12/12 green (CRUD, populated shapes, refresh reset); static smoke serve OK. Session is per page-load: refresh always returns to the demo login (no persisted session), consistent with data reset.
