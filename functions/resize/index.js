const { S3Client, GetObjectCommand, PutObjectCommand } = require('@aws-sdk/client-s3');
const Jimp = require('jimp');

const streamToBuffer = async (stream) => {
  if (!stream) return Buffer.alloc(0);
  if (Buffer.isBuffer(stream)) return stream;
  return new Promise((resolve, reject) => {
    const chunks = [];
    stream.on('data', (chunk) => chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)));
    stream.on('end', () => resolve(Buffer.concat(chunks)));
    stream.on('error', reject);
  });
};

async function processImage(buffer, width = 800) {
  const image = await Jimp.read(buffer);
  image.resize(width, Jimp.AUTO).quality(80);
  return await image.getBufferAsync(Jimp.MIME_JPEG);
}

exports.processImage = processImage;

exports.handler = async (event, context) => {
  const s3 = new S3Client({});
  const promises = (event.Records || []).map(async (record) => {
    const bucket = record.s3.bucket.name;
    const key = decodeURIComponent(record.s3.object.key.replace(/\+/g, ' '));

    const getCmd = new GetObjectCommand({ Bucket: bucket, Key: key });
    const getResp = await s3.send(getCmd);
    const bodyBuffer = await streamToBuffer(getResp.Body);

    const targetWidth = process.env.TARGET_WIDTH ? parseInt(process.env.TARGET_WIDTH, 10) : 800;
    const resized = await processImage(bodyBuffer, targetWidth);

    const outKey = key.replace(/(\.[^.]+)$/, '') + '-resized.jpg';
    const putCmd = new PutObjectCommand({
      Bucket: bucket,
      Key: outKey,
      Body: resized,
      ContentType: 'image/jpeg'
    });
    await s3.send(putCmd);

    return { bucket, key, outKey };
  });

  const results = await Promise.all(promises);
  return { statusCode: 200, body: JSON.stringify({ processed: results }) };
};
