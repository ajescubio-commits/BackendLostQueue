
import { Module } from '@nestjs/common';
import { DatabaseModule } from './database/database.module';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { ClaimsModule } from './claims/claims.module';
import { LostItemModule } from './lost_item/lost_item.module';
import { FoundItemModule } from './found_item/found_item.module';
import { LostItemResponsesModule } from './lost_item_responses/lost_item_responses.module';

@Module({
  imports: [
    DatabaseModule,
    UsersModule,
    AuthModule,
    ClaimsModule,
    LostItemModule,
    FoundItemModule,
    LostItemResponsesModule,
  ],
})
export class AppModule {}
