import { createApp } from './app.ts';
import { openDatabase } from './database.ts';

const port = Number(process.env.PORT ?? 3000);

createApp(openDatabase('cert-tracker.db')).listen(port, () => {
  console.log(`API running on http://localhost:${port}`);
});
