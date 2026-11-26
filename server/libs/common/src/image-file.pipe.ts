import {
  BadRequestException,
  Injectable,
  type PipeTransform,
} from '@nestjs/common';

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

const ACCEPTED_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
]);

@Injectable()
export class ImageFilePipe implements PipeTransform<
  Express.Multer.File | undefined,
  Express.Multer.File
> {
  transform(file: Express.Multer.File | undefined): Express.Multer.File {
    if (!file) throw new BadRequestException('Image is required');
    if (!ACCEPTED_TYPES.has(file.mimetype)) {
      throw new BadRequestException(
        'Only JPG, PNG and WEBP images are supported',
      );
    }
    if (file.size > MAX_IMAGE_BYTES) {
      throw new BadRequestException('Image should be less than 5MB');
    }
    return file;
  }
}
