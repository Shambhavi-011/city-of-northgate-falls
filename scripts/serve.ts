import { createStaticServer } from './lib/server';

const port = Number(process.env.PORT ?? 4173);
createStaticServer().listen(port, () => console.log(`Serving out/ at http://localhost:${port}`));
