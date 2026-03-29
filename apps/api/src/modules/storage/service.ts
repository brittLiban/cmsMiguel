import { randomUUID } from "node:crypto";

import { Client } from "minio";

import type { AppConfig } from "../../app/config.js";

export type UploadableFile = {
  buffer: Buffer;
  contentType: string;
  fileName: string;
};

export class MinioService {
  private readonly client: Client;

  constructor(private readonly config: AppConfig) {
    this.client = new Client({
      endPoint: config.MINIO_ENDPOINT,
      port: config.MINIO_PORT,
      useSSL: config.MINIO_USE_SSL,
      accessKey: config.MINIO_ACCESS_KEY,
      secretKey: config.MINIO_SECRET_KEY,
    });
  }

  async uploadCover(file: UploadableFile) {
    return this.uploadObject(this.config.MINIO_COVER_BUCKET, file, "covers");
  }

  async uploadBookFile(file: UploadableFile) {
    return this.uploadObject(this.config.MINIO_BOOK_BUCKET, file, "books");
  }

  async createDownloadUrl(objectKey: string, expiresInSeconds = 300) {
    return this.client.presignedGetObject(this.config.MINIO_BOOK_BUCKET, objectKey, expiresInSeconds);
  }

  private async uploadObject(bucket: string, file: UploadableFile, prefix: string) {
    const extension = file.fileName.includes(".") ? file.fileName.slice(file.fileName.lastIndexOf(".")) : "";
    const objectKey = `${prefix}/${randomUUID()}${extension}`;

    await this.client.putObject(bucket, objectKey, file.buffer, file.buffer.length, {
      "Content-Type": file.contentType,
    });

    return {
      bucket,
      objectKey,
      originalFilename: file.fileName,
      mimeType: file.contentType,
      sizeBytes: file.buffer.length,
    };
  }
}

