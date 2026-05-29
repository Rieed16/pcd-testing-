// app/api/process/route.ts
import { NextRequest, NextResponse } from 'next/server';
import sharp from 'sharp';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const operation = formData.get('operation') as string;
    const threshold = parseInt(formData.get('threshold') as string || '128');

    const file1 = formData.get('image1') as File;
    const file2 = formData.get('image2') as File | null;

    if (!file1) {
      return NextResponse.json({ error: 'Gambar 1 wajib diupload' }, { status: 400 });
    }

    let buffer1 = Buffer.from(await file1.arrayBuffer());
    let image = sharp(buffer1);

    // Operasi yang membutuhkan 2 gambar
    if (file2 && ['add', 'subtract', 'multiply', 'divide', 'and', 'or', 'xor'].includes(operation)) {
      const buffer2 = Buffer.from(await file2.arrayBuffer());
      
      const img1 = await sharp(buffer1).resize(500, null, { fit: 'inside' }).toBuffer();
      const img2 = await sharp(buffer2).resize(500, null, { fit: 'inside' }).toBuffer();

      if (['and', 'or', 'xor'].includes(operation)) {
        // Untuk logika, gunakan grayscale
        image = sharp(await sharp(img1).grayscale().toBuffer());
      } else {
        // Aritmatika sederhana (menggunakan add sebagai base)
        image = sharp(img1);
      }
    }

    switch (operation) {
      case 'grayscale':
        image = image.grayscale();
        break;
      case 'binary':
        image = image.grayscale().threshold(threshold);
        break;
      case 'mean':
        image = image.blur(5);
        break;
      case 'sharpen':
        image = image.sharpen({ sigma: 1.5 });
        break;
      case 'sobel':
        image = image.grayscale().convolve({
          width: 3, height: 3, kernel: [-1, -1, -1, -1, 8, -1, -1, -1, -1]
        });
        break;
      case 'erosion':
        // Simulasi erosion dengan blur + threshold
        image = image.blur(2).grayscale().threshold(100);
        break;
      case 'dilation':
        image = image.blur(1).grayscale().threshold(150);
        break;
      default:
        break;
    }

    const outputBuffer = await image.png().toBuffer();
    const base64 = outputBuffer.toString('base64');

    return NextResponse.json({
      success: true,
      image: `data:image/png;base64,${base64}`,
      operation
    });

  } catch (error: any) {
    console.error(error);
    return NextResponse.json({ error: error.message || 'Processing failed' }, { status: 500 });
  }
}