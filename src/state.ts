import { readFile, writeFile } from 'node:fs/promises';

import { statePath } from './paths.js';

export type RichMenuState = {
  richMenuId: string;
  previousDefaultRichMenuId?: string;
  deployedAt: string;
};

export async function readState(): Promise<RichMenuState | undefined> {
  try {
    return JSON.parse(await readFile(statePath, 'utf8')) as RichMenuState;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return undefined;
    throw error;
  }
}

export async function writeState(state: RichMenuState): Promise<void> {
  await writeFile(statePath, `${JSON.stringify(state, null, 2)}\n`, { mode: 0o600 });
}

