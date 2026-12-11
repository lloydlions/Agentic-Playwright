import { readCsvRecord } from './csvReader';

export type LoginSeedName = 'standard-user' | 'invalid-user';

export interface LoginSeed {
  username: string;
  password: string;
  storageStatePath: string;
}

const FILE = 'loginSeeds.csv';

export function resolveLoginSeed(name: LoginSeedName): LoginSeed {
  const row = readCsvRecord(FILE, (record) => record.name === name);

  const username =
    name === 'standard-user'
      ? process.env.SAUCE_USERNAME ?? row.username
      : row.username;
  const password =
    name === 'standard-user'
      ? process.env.SAUCE_PASSWORD ?? row.password
      : row.password;

  if (!username || !password) {
    throw new Error(`Missing credentials for login seed "${name}"`);
  }

  return {
    username,
    password,
    storageStatePath: row.storageStatePath ?? '',
  };
}