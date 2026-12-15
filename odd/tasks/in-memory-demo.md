# In-memory demo data (no backend, no MongoDB)

## Specs
- S1: "Me quiero quitar el dolor de cabeza de tener la base de datos activa" — the deployed app must not depend on MongoDB Atlas or any backend; server/ stays in the repo but unused by the demo.
- S2: "esos datos no tienen que venir de mongo, tienen que estar 'hardcodeados' en el proyecto" — seed data lives in the client project, regenerated identically on every load.
- S3: "la app sea aun funcional que puedas añadir, eliminar, editar etc, pero cuando refresques todo vuelva con los datos de antes" — full CRUD works in-session; a page refresh restores the exact seed state.
- S4: "La idea es que sea una app para mostrar, quizas que haya un banner que diga eso claramente" — a persistent banner clearly states this is a demo app with non-persistent data.
- S5: "podemos cambiar el form inicial con el banner que diga que es una app de demostracion y que simplemente le de al boton de acceder y lo lleve al dashboard" — the login screen becomes a demo notice with a single "Access demo" button leading straight to the dashboard; no username/password form, no signup.

## Tasks
- T1 (S2) inline — Seed data module: deterministic in-memory dataset (user, currencies, account types, accounts, categories, ~6 months of transactions) mirroring demo.service.js shapes. Commit: feat(client): add in-memory seed data store
- T2 (S2,S3) inline — Reimplement the 8 client services as async in-memory store operations with the same response.data shapes (populated account/category/currency, client-side balance math preserved). Commit: with T1 slice.
- T3 (S5) inline — Login screen: demo banner + "Access demo" button → dashboard; remove signup route/links. Commit: feat(client): demo access screen replaces login/signup
- T4 (S3,S4) inline — Persistent demo banner visible in the authenticated app. Commit: with T3 slice.
- T5 (S1) inline — Deployment: client as static site (vercel.json SPA rewrites), drop REACT_APP_API_URL usage. Commit: chore(client): static deployment config
- T6 (S3,S4) inline — Verify: production build passes; run dev and exercise CRUD + refresh reset through the UI.

## Log
- L1: "hola, no recuerdo en que quedamos. Pero quiero hacer algunos cambios en este proyecto. Ahora mismo funciona con una base de datos de mongodb conectada con mongo atlas. Me quiero quitar el dolor de cabeza de tener la base de datos activa. Creo que me gustaría usar datos que esten ya en la app, que la app sea aun funcional que puedas añadir, eliminar, editar etc, pero cuando refresques todo vuelva con los datos de antes. La idea es que sea una app para mostrar, quizas que haya un banner que diga eso claramente. Antes de hacer cualquier cosa primero crea una rama y desde ahi trabajamos"
- L2: clarification — the app will be deployed publicly as a showcase; data hardcoded in the project (frontend), not from mongo; CRUD works for testing but nothing persists; refresh restores seed; login screen becomes demo banner + access button.
- L3: decision — data lives in the frontend (in-memory store); Vercel static deploy; server/ left intact but unused. mongodb-memory-server rejected.
