import { ImageFilePipe, MAX_IMAGE_BYTES, toHttpException } from '@app/common';
import {
  Controller,
  Delete,
  Get,
  Param,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import type { AuthUser } from '../auth/entities/auth-user.entity.js';
import { CurrentUser } from '../auth/current-user.decorator.js';
import { SessionGuard } from '../auth/session.guard.js';
import { UsersService } from './users.service.js';

@Controller('users')
@UseGuards(SessionGuard)
export class UsersController {
  constructor(private readonly users: UsersService) {}

  @Get('getAllUsers')
  async findAll() {
    try {
      const result = await this.users.findAll();
      return { message: 'Users fetched successfully', result };
    } catch (error) {
      throw toHttpException(error, 'Failed to load users');
    }
  }

  @Get('getSingleUser/:id')
  async findOne(@Param('id') id: string) {
    try {
      const result = await this.users.findOne(id);
      return { message: 'User fetched successfully', result };
    } catch (error) {
      throw toHttpException(error, 'Failed to load the user');
    }
  }

  @Get('getUserDetails')
  async me(@CurrentUser() user: AuthUser) {
    try {
      const result = await this.users.withAvatarUrl(user);
      return { message: 'User details fetched successfully', result };
    } catch (error) {
      throw toHttpException(error, 'Failed to load your profile');
    }
  }

  @Post('avatar')
  @UseInterceptors(
    FileInterceptor('image', { limits: { fileSize: MAX_IMAGE_BYTES } }),
  )
  async uploadAvatar(
    @CurrentUser() user: AuthUser,
    @UploadedFile(ImageFilePipe) file: Express.Multer.File,
  ) {
    try {
      const image = await this.users.setAvatar(user.id, file);
      return { message: 'Profile photo updated', result: { image } };
    } catch (error) {
      throw toHttpException(error, 'Failed to update the profile photo');
    }
  }

  @Delete('avatar')
  async removeAvatar(@CurrentUser() user: AuthUser) {
    try {
      await this.users.removeAvatar(user.id);
      return { message: 'Profile photo removed' };
    } catch (error) {
      throw toHttpException(error, 'Failed to remove the profile photo');
    }
  }
}
