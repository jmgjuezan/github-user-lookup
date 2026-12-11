import { createApp } from './app.js';
import { env } from './config/env.js';

const app = createApp();
app.listen(env.PORT, () => {
  console.log(`GitHub Lookup API listening at http://localhost:${env.PORT}`);
});
