import { Controller, Get, Post, Body, Patch, Param, Delete, ParseUUIDPipe, UseGuards, Req } from '@nestjs/common';
import { BarsService } from './bars.service';
import { CreateBarDto } from './dto/create-bar.dto';
import { UpdateBarDto } from './dto/update-bar.dto';
import { AuthGuard } from '../auth/auth.guard';
import type { AuthenticatedRequest } from '../auth/auth.guard';
import { AdminOnly } from '../auth/admin-only.decorator';

@Controller('bars')
export class BarsController {
  constructor(private readonly barsService: BarsService) { }

  @UseGuards(AuthGuard)
  @Post()
  create(@Req() req: AuthenticatedRequest, @Body() createBarDto: CreateBarDto) {
    return this.barsService.create(createBarDto, req.user);
  }

  @Get()
  findAll() {
    return this.barsService.findAll();
  }

  // web-route update
  @AdminOnly()
  @Get('admin/manageable')
  findAdminManageable() {
    return this.barsService.findAdminManageable();
  }

  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.barsService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(AuthGuard)
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateBarDto: UpdateBarDto,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.barsService.update(id, updateBarDto, req.user);
  }

  // web-route update
  @Delete(':id')
  @UseGuards(AuthGuard)
  remove(@Param('id', ParseUUIDPipe) id: string, @Req() req: AuthenticatedRequest) {
    return this.barsService.remove(id, req.user);
  }
}
