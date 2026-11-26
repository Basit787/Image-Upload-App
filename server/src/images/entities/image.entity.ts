import type { Image } from '@app/db';

export type { Image };

export type ImageWithUrl = Image & { url: string };

export type BinImage = ImageWithUrl & { purgeAt: Date };
