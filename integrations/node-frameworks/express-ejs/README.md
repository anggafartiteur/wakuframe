# Wakuframe + Express & EJS

Serve Wakuframe's compiled `dist/` assets directly from `node_modules/wakuframe/dist` using `express.static`, then reference them in your EJS layout.

## Setup

```bash
npm install express ejs wakuframe
```

1. Mount `node_modules/wakuframe/dist` at `/vendor/wakuframe` in `server.js`.
2. Include `/vendor/wakuframe/wakuframe.min.css` and `/vendor/wakuframe/wakuframe.min.js` in `views/layout.ejs`.
3. Start the server:

```bash
node server.js
```
