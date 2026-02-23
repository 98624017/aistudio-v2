import 'dotenv/config';
import { app } from './app';
import { config } from './lib/config';

app.listen(config.API_PORT, () => {
  console.log(`[API] Server running on port ${config.API_PORT}`);
});
