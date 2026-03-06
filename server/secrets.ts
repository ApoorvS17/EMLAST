let secrets: any = null;

export async function initializeSecrets(): Promise<void> {
  secrets = {};
  
  if (process.env.DATABASE_URL) {
    secrets['DATABASE_URL'] = process.env.DATABASE_URL;
  }
  
  for (const [key, value] of Object.entries(process.env)) {
    if (value !== undefined) {
      secrets[key] = value;
    }
  }
  
  console.log('[Secrets] Loaded from environment variables');
}

export function getSecret(key: string): string {
  if (!secrets) throw new Error("Secrets not initialized");
  const value = secrets[key] || process.env[key];
  if (!value) {
    console.error(`[Secrets] Missing key: ${key}. Available keys:`, Object.keys(secrets));
    throw new Error(`Secret '${key}' not found`);
  }
  return value;
}
