import path from 'node:path';
import { createRequire } from 'node:module';
import express from 'express';

const require = createRequire(import.meta.url);
const wakuframePkgDir = path.dirname(require.resolve('wakuframe/package.json'));

const app = express();
app.set('view engine', 'ejs');
app.set('views', path.resolve('views'));

app.use('/vendor/wakuframe', express.static(path.join(wakuframePkgDir, 'dist')));

app.get('/', (req, res) => {
  res.render('layout', {
    title: 'Operations Dashboard',
    theme: 'mint',
  });
});

const port = Number(process.env.PORT || 3000);
app.listen(port, () => {
  console.log(`Wakuframe Express + EJS running at http://localhost:${port}`);
});
