const { processImage, handler } = require('../functions/resize/index');
const Jimp = require('jimp');
const { PassThrough } = require('stream');

jest.setTimeout(10000);

describe('processImage', () => {
  test('resizes image buffer to target width', async () => {
    const img = new Jimp(200, 100, 0xffffffff);
    const buf = await img.getBufferAsync(Jimp.MIME_PNG);

    const resizedBuf = await processImage(buf, 50);
    const resizedImg = await Jimp.read(resizedBuf);

    expect(resizedImg.getWidth()).toBe(50);
  });
});

// Mocking S3 Client for handler tests
jest.mock('@aws-sdk/client-s3', () => {
  const original = jest.requireActual('@aws-sdk/client-s3');
  return {
    ...original,
    S3Client: jest.fn().mockImplementation(() => ({ send: jest.fn() })),
  };
});

const { S3Client } = require('@aws-sdk/client-s3');

describe('handler', () => {
  test('reads image from S3 and writes resized image back', async () => {
    const img = new Jimp(120, 60, 0xffffffff);
    const buf = await img.getBufferAsync(Jimp.MIME_PNG);

    // create stream that simulates GetObjectCommand Body
    const stream = new PassThrough();
    stream.end(buf);

    const sendMock = jest.fn().mockImplementation((cmd) => {
      const name = cmd.constructor && cmd.constructor.name;
      if (name === 'GetObjectCommand') {
        return { Body: stream };
      }
      if (name === 'PutObjectCommand') {
        // capture inputs for assertion
        return {};
      }
      return {};
    });

    S3Client.mockImplementation(() => ({ send: sendMock }));

    const event = {
      Records: [
        {
          s3: {
            bucket: { name: 'my-bucket' },
            object: { key: 'test-image.png' }
          }
        }
      ]
    };

    const resp = await handler(event);
    expect(resp.statusCode).toBe(200);
    expect(sendMock).toHaveBeenCalled();

    // verify GetObject and PutObject were called
    const calls = sendMock.mock.calls.map(c => c[0].constructor.name);
    expect(calls).toEqual(expect.arrayContaining(['GetObjectCommand', 'PutObjectCommand']));
  });
});
