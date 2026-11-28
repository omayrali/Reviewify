import { randomUUID } from "node:crypto";

import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

import { InternalServerErrorException } from "../utils/errorHandler.util.js";

export const client = new S3Client({
  region: process.env.AWS_REGION,
  forcePathStyle: Boolean(process.env.AWS_ENDPOINT_URL),
});

const createSigningClient = () => {
  if (!process.env.S3_PUBLIC_ENDPOINT) {
    return client;
  }

  return new S3Client({
    region: process.env.AWS_REGION,
    endpoint: process.env.S3_PUBLIC_ENDPOINT,
    forcePathStyle: true,
  });
};

const signingClient = createSigningClient();

const defaultBucket = () => process.env.EVIDENCE_BUCKET;

const safeName = (name) => name.replace(/[^A-Za-z0-9._-]/g, "_");

export const getPresignedURL = async ({ command, expiresIn = 130 }) => {
  return await getSignedUrl(signingClient, command, { expiresIn });
};

export const uploadAsset = async ({
  Bucket = defaultBucket(),
  path,
  file,
  fileName,
  ACL,
  contentType,
}) => {
  if (!Bucket)
    throw new InternalServerErrorException(
      "Failed to upload asset: no bucket set",
    );

  const name = safeName(fileName ?? `${randomUUID()}-${file.originalname}`);
  const Key = `${path}/${file.fieldname}/${name}`;

  await client.send(
    new PutObjectCommand({
      Bucket,
      Key,
      ACL,
      Body: file.buffer,
      ContentType: file.mimetype || contentType,
    }),
  );
  return Key;
};

export const uploadAssets = async ({ files, path }) => {
  const keys = await Promise.all(
    files.map((file) => uploadAsset({ file, path })),
  );
  return Object.fromEntries(files.map((file, i) => [file.fieldname, keys[i]]));
};

export const getAsset = async ({
  Bucket = defaultBucket(),
  Key,
  expiresIn,
}) => {
  const command = new GetObjectCommand({ Bucket, Key });
  return await getPresignedURL({ command, expiresIn });
};

export const deleteAsset = async ({ Bucket = defaultBucket(), Key }) => {
  return await client.send(new DeleteObjectCommand({ Bucket, Key }));
};

export const deleteAssets = async (Keys) => {
  await Promise.all(Keys.map((Key) => deleteAsset({ Key })));
};
