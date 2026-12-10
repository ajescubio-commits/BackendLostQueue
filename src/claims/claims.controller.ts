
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

import { ClaimsService } from './claims.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('claims')
@UseGuards(JwtAuthGuard)
export class ClaimsController {
  constructor(private claimsService: ClaimsService) {}

  @Get()
  async getAll(@Req() req: any) {
    return this.claimsService.getAll(req.user.userId);
  }

  @Get(':id')
  async getOne(@Param('id') id: string, @Req() req: any) {
    return this.claimsService.findById(+id, req.user.userId);
  }

  @Post()
  async create(@Body() body: any, @Req() req: any) {
    return this.claimsService.createClaim({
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
    return this.claimsService.updateClaim(
      +id,
      body,
      req.user.userId,
    );
  }

  @Delete(':id')
  async remove(@Param('id') id: string, @Req() req: any) {
    return this.claimsService.deleteClaim(
      +id,
      req.user.userId,
    );
  }
}
