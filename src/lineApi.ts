import { readFile, stat } from 'node:fs/promises';

import type { RichMenuConfig, RichMenuSummary } from './types.js';

const MESSAGING_API = 'https://api.line.me';
const DATA_API = 'https://api-data.line.me';
const MAX_IMAGE_BYTES = 1024 * 1024;

export class LineRichMenuClient {
  constructor(private readonly accessToken: string) {}

  private async request<T>(url: string, init: RequestInit = {}): Promise<T> {
    const response = await fetch(url, {
      ...init,
      headers: {
        Authorization: `Bearer ${this.accessToken}`,
        ...init.headers
      }
    });
    if (!response.ok) {
      const details = await response.text();
      throw new Error(`LINE API ${response.status}: ${details || response.statusText}`);
    }
    if (response.status === 204) return undefined as T;
    const body = await response.text();
    return body ? JSON.parse(body) as T : undefined as T;
  }

  async create(config: RichMenuConfig): Promise<string> {
    const result = await this.request<{ richMenuId: string }>(`${MESSAGING_API}/v2/bot/richmenu`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(config)
    });
    return result.richMenuId;
  }

  async uploadImage(richMenuId: string, imagePath: string): Promise<void> {
    const imageStats = await stat(imagePath);
    if (imageStats.size > MAX_IMAGE_BYTES) {
      throw new Error(`Rich Menu image exceeds 1 MB: ${imageStats.size} bytes`);
    }
    await this.request<void>(`${DATA_API}/v2/bot/richmenu/${encodeURIComponent(richMenuId)}/content`, {
      method: 'POST',
      headers: { 'Content-Type': 'image/png' },
      body: await readFile(imagePath)
    });
  }

  async setDefault(richMenuId: string): Promise<void> {
    await this.request<void>(`${MESSAGING_API}/v2/bot/user/all/richmenu/${encodeURIComponent(richMenuId)}`, {
      method: 'POST'
    });
  }

  async getDefault(): Promise<string | undefined> {
    try {
      const result = await this.request<{ richMenuId: string }>(`${MESSAGING_API}/v2/bot/user/all/richmenu`);
      return result.richMenuId;
    } catch (error) {
      if (error instanceof Error && error.message.includes('LINE API 404')) return undefined;
      throw error;
    }
  }

  async list(): Promise<RichMenuSummary[]> {
    const result = await this.request<{ richmenus: RichMenuSummary[] }>(`${MESSAGING_API}/v2/bot/richmenu/list`);
    return result.richmenus;
  }

  async delete(richMenuId: string): Promise<void> {
    await this.request<void>(`${MESSAGING_API}/v2/bot/richmenu/${encodeURIComponent(richMenuId)}`, {
      method: 'DELETE'
    });
  }
}

