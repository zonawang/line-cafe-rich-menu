import 'dotenv/config';

import { loadRichMenuConfig } from './config.js';
import { LineRichMenuClient } from './lineApi.js';
import { pngPath } from './paths.js';
import { readState, writeState } from './state.js';

function requiredAccessToken(): string {
  const value = process.env.LINE_CHANNEL_ACCESS_TOKEN?.trim();
  if (!value) throw new Error('Missing LINE_CHANNEL_ACCESS_TOKEN. Copy .env.example to .env first.');
  return value;
}

function printHelp(): void {
  console.log(`Usage: npm run richmenu -- <command> [richMenuId]

Commands:
  deploy                 Create, upload and set this Rich Menu as default
  status                 Show the current default Rich Menu
  list                   List Rich Menus in this LINE channel
  create                 Create the Rich Menu definition only
  upload [richMenuId]    Upload assets/rich-menu.png
  set-default [id]       Set a Rich Menu as the default
  delete <id>            Delete one explicit Rich Menu ID
`);
}

const command = process.argv[2] ?? 'help';
const explicitId = process.argv[3];
const client = command === 'help' ? undefined : new LineRichMenuClient(requiredAccessToken());

async function resolveId(): Promise<string> {
  if (explicitId) return explicitId;
  const state = await readState();
  if (!state) throw new Error('No Rich Menu ID supplied and .rich-menu-state.json does not exist');
  return state.richMenuId;
}

switch (command) {
  case 'deploy': {
    const config = await loadRichMenuConfig();
    const previousDefaultRichMenuId = await client!.getDefault();
    const richMenuId = await client!.create(config);
    try {
      await client!.uploadImage(richMenuId, pngPath);
      await client!.setDefault(richMenuId);
      await writeState({ richMenuId, previousDefaultRichMenuId, deployedAt: new Date().toISOString() });
      console.log(`Deployed default Rich Menu: ${richMenuId}`);
      if (previousDefaultRichMenuId) console.log(`Previous default kept for rollback: ${previousDefaultRichMenuId}`);
    } catch (error) {
      await client!.delete(richMenuId).catch(() => undefined);
      throw error;
    }
    break;
  }
  case 'status': {
    const richMenuId = await client!.getDefault();
    console.log(richMenuId ? `Default Rich Menu: ${richMenuId}` : 'No default Rich Menu');
    break;
  }
  case 'list': {
    const defaultId = await client!.getDefault();
    const richMenus = await client!.list();
    if (!richMenus.length) console.log('No Rich Menus found');
    for (const menu of richMenus) {
      console.log(`${menu.richMenuId}${menu.richMenuId === defaultId ? ' (default)' : ''} - ${menu.name}`);
    }
    break;
  }
  case 'create': {
    const richMenuId = await client!.create(await loadRichMenuConfig());
    await writeState({ richMenuId, deployedAt: new Date().toISOString() });
    console.log(`Created Rich Menu: ${richMenuId}`);
    break;
  }
  case 'upload': {
    const richMenuId = await resolveId();
    await client!.uploadImage(richMenuId, pngPath);
    console.log(`Uploaded image to ${richMenuId}`);
    break;
  }
  case 'set-default': {
    const richMenuId = await resolveId();
    await client!.setDefault(richMenuId);
    console.log(`Default Rich Menu set to ${richMenuId}`);
    break;
  }
  case 'delete': {
    if (!explicitId) throw new Error('delete requires an explicit Rich Menu ID');
    await client!.delete(explicitId);
    console.log(`Deleted Rich Menu: ${explicitId}`);
    break;
  }
  default:
    printHelp();
}

