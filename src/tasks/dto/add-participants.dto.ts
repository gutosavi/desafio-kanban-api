import {
  ArrayNotEmpty,
  ArrayUnique,
  IsArray,
  IsMongoId,
} from 'class-validator';

export class AddParticipantsDto {
  @IsArray()
  @ArrayUnique()
  @ArrayNotEmpty()
  @IsMongoId({ each: true })
  participants: string[];
}
