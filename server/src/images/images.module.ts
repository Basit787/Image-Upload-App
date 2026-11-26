import { Module } from '@nestjs/common';
import { CommonModule } from '@app/common';
import { ImagesController } from './images.controller.js';
import { ImagesService } from './images.service.js';

@Module({
  imports: [CommonModule],
  controllers: [ImagesController],
  providers: [ImagesService],
})
export class ImagesModule {}
