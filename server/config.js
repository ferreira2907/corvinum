import { loadEnvFile } from 'node:process';
import { fileURLToPath } from 'node:url';

// Resolve relative to this module, so launching from another directory still
// loads the same credentials. Existing process variables retain precedence.
try {
  loadEnvFile(fileURLToPath(new URL('./.env', import.meta.url)));
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
}

// Credentials stay in server/.env, outside the frontend bundle.
export const PORT = Number(process.env.PORT) || 8787;
export const MODEL_NAME = process.env.ANTHROPIC_MODEL || 'claude-haiku-4-5';
