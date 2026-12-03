import { Controller, Get, Post, Body, Patch, Param, Delete, ParseUUIDPipe, UseGuards, Req, Query } from '@nestjs/common';
import { BarsService } from './bars.service';
import { CreateBarDto } from './dto/create-bar.dto';
import { SearchBarsDto } from './dto/search-bars.dto';
import { UpdateBarDto } from './dto/update-bar.dto';
import { AuthGuard } from '../auth/auth.guard';
import type { AuthenticatedRequest } from '../auth/auth.guard';

@Controller('bars')
export class BarsController {
  constructor(private readonly barsService: BarsService) { }

  @UseGuards(AuthGuard)
  @Post()
  create(@Body() createBarDto: CreateBarDto, @Req() req: AuthenticatedRequest) {
    return this.barsService.create(createBarDto, req.user.id);
  }

  @Get()
  findAll() {
    return this.barsService.findAll();
  }

  @Get('search')
  search(@Query() searchBarsDto: SearchBarsDto) {
    return this.barsService.search(searchBarsDto);
  }

  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.barsService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id', ParseUUIDPipe) id: string, @Body() updateBarDto: UpdateBarDto) {
    return this.barsService.update(id, updateBarDto);
  }

  @Delete(':id')
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.barsService.remove(id);
  }
}
