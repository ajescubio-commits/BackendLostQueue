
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

import { FoundItemService } from './found_item.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('found_items')
@UseGuards(JwtAuthGuard)
export class FoundItemController {
  constructor(private foundItemService: FoundItemService) {}

  @Get()
  async getAll() {
    return this.foundItemService.getAll();
  }

  @Get(':id')
  async getOne(@Param('id') id: string) {
    return this.foundItemService.findById(+id);
  }

  @Post()
  async create(@Body() body: any, @Req() req: any) {
    return this.foundItemService.createFoundItem({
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
    return this.foundItemService.updateFoundItem(
      +id,
      body,
      req.user.userId,
    );
  }

  @Delete(':id')
  async remove(@Param('id') id: string, @Req() req: any) {
    return this.foundItemService.deleteFoundItem(
      +id,
      req.user.userId,
    );
  }
}
