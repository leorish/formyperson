# ForMyPerson

## Preview

The separate ForMyPerson-Demo.html file opens in a browser with four sample templates. Choose Templates, then Make this yours. In the editor, open Edit gift on phones and select Style to try Midnight chrome. The demo works without credentials. It has no connected accounts, uploads, AI requests, purchases or publishing.

## Run the project

Use a current Node.js 22 or 24 LTS installation and npm. From this directory run `npm install`, then `npm run showcase` to preview the compiled UI with sample templates at http://127.0.0.1:8755/. This read-only preview uses preview.mjs and never writes to PostgreSQL. It is separate from the connected server.

For the connected app, keep your existing Firebase configuration, server environment, PostgreSQL schema and data, and private_uploads directory. Use the variables listed in .env.example in the environment or a local .env file. Run `npm run dev` for the existing Express and Vite server. Use `npm run lint` for TypeScript and `npm run build` for the frontend. The connected app requires the existing database catalog. Its original template seed list is empty. The sample templates are excluded from the connected catalog.

## Changes

The homepage links to the gallery and the gift playground. The playground includes the relationship picker, occasion carousel, personalised demo, interactions, approved reviews and FAQ. Account, order, admin, checkout, preview and published routes keep their existing paths. Midnight chrome is optional so opening an existing project does not change the recipient's theme.

Before a production release, test an authenticated draft, photo upload, AI suggestions, test checkout, passcode, QR link and admin permissions using your existing staging services. The local checks used sample data and signed-out routes.
# formyperson
