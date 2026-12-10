
import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Req,
  UseGuards,
  ParseIntPipe,
} from '@nestjs/common';

import { LostItemResponsesService } from './lost_item_responses.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('lost_item_responses')
@UseGuards(JwtAuthGuard)
export class LostItemResponsesController {
  constructor(
    private readonly lostItemResponsesService: LostItemResponsesService,
  ) {}

  @Post()
  create(
    @Req() req: any,
    @Body() body: { lost_id: number; message: string },
  ) {
    return this.lostItemResponsesService.create(
      req.user.userId,
      body,
    );
  }

  @Get('inbox')
  getInbox(@Req() req: any) {
    return this.lostItemResponsesService.getInbox(
      req.user.userId,
    );
  }

  @Get('sent')
  getSent(@Req() req: any) {
    return this.lostItemResponsesService.getSent(
      req.user.userId,
    );
  }

  @Get(':id')
  getOne(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: any,
  ) {
    return this.lostItemResponsesService.getOne(
      id,
      req.user.userId,
    );
  }
}
