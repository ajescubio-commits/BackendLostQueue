
import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
  Req,
} from '@nestjs/common';

import { LostItemService } from './lost_item.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('lost_items')
@UseGuards(JwtAuthGuard)
export class LostItemController {
  constructor(private lostItemService: LostItemService) {}

  @Get()
  async getAll() {
    return this.lostItemService.getAll();
  }

  @Get(':id')
  async getOne(@Param('id') id: string) {
    return this.lostItemService.findById(+id);
  }

  @Post()
  async create(@Body() body: any, @Req() req: any) {
    return this.lostItemService.createLostItem({
      ...body,
      user_id: req.user.userId,
    });
  }

  @Put(':id')
  async update(
    @Param('id') id: string,
    @Body() body: any,
    @Req() req: any,
  ) {
    return this.lostItemService.updateLostItem(
      +id,
      body,
      req.user.userId,
    );
  }

  @Delete(':id')
  async remove(@Param('id') id: string, @Req() req: any) {
    return this.lostItemService.deleteLostItem(
      +id,
      req.user.userId,
    );
  }
}
