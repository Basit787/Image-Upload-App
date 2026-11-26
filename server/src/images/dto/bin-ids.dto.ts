import { ArrayMaxSize, ArrayMinSize, IsArray, IsUUID } from 'class-validator';

export class BinIdsDto {
  @IsArray({ message: 'ids must be an array' })
  @ArrayMinSize(1, { message: 'Select at least one image' })
  @ArrayMaxSize(200, { message: 'Select at most 200 images at a time' })
  @IsUUID('all', { each: true, message: 'Each id must be a UUID' })
  ids!: string[];
}
