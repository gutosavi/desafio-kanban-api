import { ArrayUnique, IsArray, IsMongoId } from 'class-validator';

export class AddParticipantsDto {
  @IsArray()
  @ArrayUnique()
  @IsMongoId({ each: true })
  participants: string[];
}
