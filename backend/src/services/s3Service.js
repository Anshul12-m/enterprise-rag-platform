const {
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
} = require("@aws-sdk/client-s3");

const { getSignedUrl } = require("@aws-sdk/s3-request-presigner");

const s3 = require("../config/s3");

const crypto = require("crypto");
const path = require("path");

// Upload File

const uploadToS3 = async (file, organizationId, knowledgeBaseId) => {
  const extension = path.extname(file.originalname).toLowerCase();

  const uniqueName = crypto.randomUUID() + extension;

  const key = `organizations/${organizationId}/${knowledgeBaseId}/${uniqueName}`;

  await s3.send(
    new PutObjectCommand({
      Bucket: process.env.AWS_BUCKET_NAME,

      Key: key,

      Body: file.buffer,

      ContentType: "application/octet-stream",
    }),
  );

  return key;
};

// Download File

const downloadFromS3 = async (key) => {
  const response = await s3.send(
    new GetObjectCommand({
      Bucket: process.env.AWS_BUCKET_NAME,

      Key: key,
    }),
  );

  const bytes = await response.Body.transformToByteArray();

  return Buffer.from(bytes);
};

// Delete File

const deleteFromS3 = async (key) => {
  await s3.send(
    new DeleteObjectCommand({
      Bucket: process.env.AWS_BUCKET_NAME,

      Key: key,
    }),
  );
};

// Generate Temporary URL

const generateSignedUrl = async (key) => {
  const command = new GetObjectCommand({
    Bucket: process.env.AWS_BUCKET_NAME,

    Key: key,
  });

  const url = await getSignedUrl(
    s3,

    command,

    {
      expiresIn: 300,
    },
  );

  return url;
};

module.exports = {
  uploadToS3,

  downloadFromS3,

  deleteFromS3,

  generateSignedUrl,
};
