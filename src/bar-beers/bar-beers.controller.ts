import { Controller, Get, Post, Body, Patch, Param, Delete, ParseUUIDPipe, UseGuards, Req } from '@nestjs/common';
import { BarBeersService } from './bar-beers.service';
import { CreateBarBeerDto } from './dto/create-bar-beer.dto';
import { UpdateBarBeerDto } from './dto/update-bar-beer.dto';
import { AuthGuard } from '../auth/auth.guard';
import type { AuthenticatedRequest } from '../auth/auth.guard';
@Controller('bar-beers')
export class BarBeersController {
  constructor(private readonly barBeersService: BarBeersService) { }

  @UseGuards(AuthGuard)
  @Post()
  create(@Body() createBarBeerDto: CreateBarBeerDto, @Req() req: AuthenticatedRequest) {
    return this.barBeersService.create(createBarBeerDto, req.user);
  }

  @Get()
  findAll() {
    return this.barBeersService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.barBeersService.findOne(id);
  }

  @UseGuards(AuthGuard)
  @Patch(':id')
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateBarBeerDto: UpdateBarBeerDto,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.barBeersService.update(id, updateBarBeerDto, req.user);
  }

  @UseGuards(AuthGuard)
  @Delete(':id')
  remove(@Param('id', ParseUUIDPipe) id: string, @Req() req: AuthenticatedRequest) {
    return this.barBeersService.remove(id, req.user);
  }
}
