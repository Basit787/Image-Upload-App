import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Post,
  StreamableFile,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import type { AuthUser } from '../auth/entities/auth-user.entity.js';
import { CurrentUser } from '../auth/current-user.decorator.js';
import { SessionGuard } from '../auth/session.guard.js';
import {
  attachmentDisposition,
  ImageFilePipe,
  MAX_IMAGE_BYTES,
  toHttpException,
} from '@app/common';
import { BinIdsDto } from './dto/bin-ids.dto.js';
import { ImagesService } from './images.service.js';

@Controller('image')
@UseGuards(SessionGuard)
export class ImagesController {
  constructor(private readonly images: ImagesService) {}

  @Post('uploadImage')
  @UseInterceptors(
    FileInterceptor('image', { limits: { fileSize: MAX_IMAGE_BYTES } }),
  )
  async upload(
    @CurrentUser() user: AuthUser,
    @UploadedFile(ImageFilePipe) file: Express.Multer.File,
  ) {
    try {
      const result = await this.images.upload(user.id, file);
      return { message: 'Image uploaded successfully', result };
    } catch (error) {
      throw toHttpException(error, 'Failed to upload image');
    }
  }

  @Get('getAllImages')
  async findAll(@CurrentUser() user: AuthUser) {
    try {
      const result = await this.images.listActive(user.id);
      return { message: 'Images fetched successfully', result };
    } catch (error) {
      throw toHttpException(error, 'Failed to load images');
    }
  }

  @Get('bin')
  async findBin(@CurrentUser() user: AuthUser) {
    try {
      const result = await this.images.listBin(user.id);
      return { message: 'Bin fetched successfully', result };
    } catch (error) {
      throw toHttpException(error, 'Failed to load the bin');
    }
  }

  @Get('download/:id')
  async download(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    try {
      const { image, object } = await this.images.getForDownload(user.id, id);
      return new StreamableFile(object.body, {
        type: image.type,
        length: object.length,
        disposition: attachmentDisposition(image.name),
      });
    } catch (error) {
      throw toHttpException(error, 'Failed to download the image');
    }
  }

  @Delete('deleteImage/:id')
  async moveToBin(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    try {
      const result = await this.images.moveToBin(user.id, id);
      return { message: 'Image moved to bin', result };
    } catch (error) {
      throw toHttpException(error, 'Failed to move the image to the bin');
    }
  }

  @Post('restore')
  @HttpCode(200)
  async restoreMany(@CurrentUser() user: AuthUser, @Body() body: BinIdsDto) {
    try {
      const count = await this.images.restoreMany(user.id, body.ids);
      return { message: 'Images restored', count };
    } catch (error) {
      throw toHttpException(error, 'Failed to restore images');
    }
  }

  @Post('bin/delete')
  @HttpCode(200)
  async deleteManyForever(
    @CurrentUser() user: AuthUser,
    @Body() body: BinIdsDto,
  ) {
    try {
      const count = await this.images.deleteManyForever(user.id, body.ids);
      return { message: 'Images deleted permanently', count };
    } catch (error) {
      throw toHttpException(error, 'Failed to delete images');
    }
  }

  @Post('restore/:id')
  @HttpCode(200)
  async restore(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    try {
      const result = await this.images.restore(user.id, id);
      return { message: 'Image restored', result };
    } catch (error) {
      throw toHttpException(error, 'Failed to restore the image');
    }
  }

  @Delete('bin/:id')
  async deleteForever(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    try {
      const result = await this.images.deleteForever(user.id, id);
      return { message: 'Image deleted permanently', result };
    } catch (error) {
      throw toHttpException(error, 'Failed to delete the image');
    }
  }

  @Delete('bin')
  async emptyBin(@CurrentUser() user: AuthUser) {
    try {
      const count = await this.images.emptyBin(user.id);
      return { message: 'Bin emptied', count };
    } catch (error) {
      throw toHttpException(error, 'Failed to empty the bin');
    }
  }

  // Kept from the original API; the :id segment is ignored (scoped to the session user).
  @Delete('deleteAllImages/:id')
  async deleteAll(@CurrentUser() user: AuthUser) {
    try {
      const count = await this.images.deleteAll(user.id);
      return { message: 'All images deleted successfully', count };
    } catch (error) {
      throw toHttpException(error, 'Failed to delete images');
    }
  }
}
