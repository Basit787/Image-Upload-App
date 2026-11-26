import {
  CreateBucketCommand,
  DeleteObjectCommand,
  GetObjectCommand,
  HeadBucketCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { Injectable, Logger, type OnModuleInit } from '@nestjs/common';
import type { Readable } from 'node:stream';
import { setTimeout as sleep } from 'node:timers/promises';

const SIGNED_URL_TTL_SECONDS = 900;

// S3_ENDPOINT is set for a local emulator (Floci); unset means real AWS S3.
const createClient = (endpoint: string | undefined) => {
  const { AWS_REGION, AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY } = process.env;
  return new S3Client({
    region: AWS_REGION,
    endpoint,
    forcePathStyle: Boolean(endpoint),
    credentials:
      AWS_ACCESS_KEY_ID && AWS_SECRET_ACCESS_KEY
        ? {
            accessKeyId: AWS_ACCESS_KEY_ID,
            secretAccessKey: AWS_SECRET_ACCESS_KEY,
          }
        : undefined,
  });
};

@Injectable()
export class StorageService implements OnModuleInit {
  private readonly logger = new Logger(StorageService.name);
  private readonly bucket = process.env.AWS_BUCKET!;
  private readonly endpoint = process.env.S3_ENDPOINT;
  private readonly client = createClient(this.endpoint);
  // Presigned URLs are opened by the browser, so sign them for the host it can reach.
  private readonly signer = createClient(
    process.env.S3_PUBLIC_ENDPOINT ?? this.endpoint,
  );

  async onModuleInit() {
    if (this.endpoint) await this.ensureBucket();
  }

  async put(key: string, body: Buffer, contentType: string) {
    await this.client.send(
      new PutObjectCommand({
        Bucket: this.bucket,
        Key: key,
        Body: body,
        ContentType: contentType,
      }),
    );
  }

  async get(key: string) {
    const object = await this.client.send(
      new GetObjectCommand({ Bucket: this.bucket, Key: key }),
    );
    return { body: object.Body as Readable, length: object.ContentLength };
  }

  signedUrl(key: string) {
    return getSignedUrl(
      this.signer,
      new GetObjectCommand({ Bucket: this.bucket, Key: key }),
      { expiresIn: SIGNED_URL_TTL_SECONDS },
    );
  }

  async delete(key: string) {
    await this.client.send(
      new DeleteObjectCommand({ Bucket: this.bucket, Key: key }),
    );
  }

  async deleteMany(keys: string[]) {
    await Promise.all(keys.map((key) => this.delete(key)));
  }

  // Emulators start empty: create the bucket, retrying while the emulator boots.
  private async ensureBucket() {
    for (let attempt = 1; attempt <= 10; attempt++) {
      try {
        await this.client.send(new HeadBucketCommand({ Bucket: this.bucket }));
        return;
      } catch (error) {
        if (isNotFound(error)) {
          await this.client.send(
            new CreateBucketCommand({ Bucket: this.bucket }),
          );
          this.logger.log(
            `Created bucket "${this.bucket}" at ${this.endpoint}`,
          );
          return;
        }
        if (attempt === 10) {
          this.logger.warn(
            `S3 not reachable at ${this.endpoint}: ${String(error)}`,
          );
          return;
        }
        await sleep(1000);
      }
    }
  }
}

const isNotFound = (error: unknown) =>
  (error as { $metadata?: { httpStatusCode?: number } }).$metadata
    ?.httpStatusCode === 404;
