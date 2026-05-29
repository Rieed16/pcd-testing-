// lib/imageUtils.ts
import sharp from 'sharp';

export async function processImage(
  buffer: Buffer,
  operation: string,
  options: any = {}
): Promise<Buffer> {
  let image = sharp(buffer);

  switch (operation) {
    case 'grayscale':
      image = image.grayscale();
      break;

    case 'binary':
      image = image.grayscale().threshold(options.threshold || 128);
      break;

    case 'mean': // Blur
      image = image.blur(5);
      break;

    case 'sharpen':
      image = image.sharpen({ sigma: 1.5, m1: 1.0 });
      break;

    case 'sobel': // Edge detection
      image = image
        .grayscale()
        .convolve({
          width: 3,
          height: 3,
          kernel: [-1, -1, -1, -1, 8, -1, -1, -1, -1],
        });
      break;

    default:
      break;
  }

  return image.png().toBuffer();
}

export async function getHistogram(buffer: Buffer): Promise<number[]> {
  const { data } = await sharp(buffer)
    .grayscale()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const histogram = new Array(256).fill(0);
  for (const value of data) {
    histogram[value]++;
  }
  return histogram;
}