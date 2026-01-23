import sharp from 'sharp';

const MAX_WIDTH = 1440;
const QUALITY = 85;

export async function optimizeImage(buffer: Buffer): Promise<{ buffer: Buffer; info: sharp.OutputInfo }> {
    const { data, info } = await sharp(buffer)
        .resize({
            width: MAX_WIDTH,
            withoutEnlargement: true,
            fit: 'inside',
        })
        .webp({
            quality: QUALITY,
            effort: 4,
            smartSubsample: false,
        })
        .toBuffer({ resolveWithObject: true });

    return { buffer: data, info };
}
