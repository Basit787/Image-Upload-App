import { randomUUID } from 'node:crypto';

export const createKey = (name: string) => `${randomUUID()}-${name}`;

export const getMb = (size: number) =>
  `${Math.round((size / 1024 ** 2) * 100) / 100}Mb`;

// RFC 6266: ASCII fallback plus the UTF-8 name for browsers that support it.
export const attachmentDisposition = (name: string) =>
  `attachment; filename="${name.replace(/[^\x20-\x7e]|"/g, '_')}"; filename*=UTF-8''${encodeURIComponent(name)}`;
