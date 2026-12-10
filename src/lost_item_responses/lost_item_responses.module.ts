
import { Module } from '@nestjs/common';
import { DatabaseModule } from '../database/database.module';
import { LostItemResponsesService } from './lost_item_responses.service';
import { LostItemResponsesController } from './lost_item_responses.controller';

@Module({
  imports: [DatabaseModule],
  controllers: [LostItemResponsesController],
  providers: [LostItemResponsesService],
  exports: [LostItemResponsesService],
})
export class LostItemResponsesModule {}
