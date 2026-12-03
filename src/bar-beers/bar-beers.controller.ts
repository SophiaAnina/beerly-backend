import { Controller, Get, Post, Body, Patch, Param, Delete, ParseUUIDPipe, UseGuards } from '@nestjs/common';
import { BarBeersService } from './bar-beers.service';
import { CreateBarBeerDto } from './dto/create-bar-beer.dto';
import { UpdateBarBeerDto } from './dto/update-bar-beer.dto';
import { AuthGuard } from '../auth/auth.guard';

@Controller('bar-beers')
export class BarBeersController {
  constructor(private readonly barBeersService: BarBeersService) { }

  @UseGuards(AuthGuard)
  @Post()
  create(@Body() createBarBeerDto: CreateBarBeerDto) {
    return this.barBeersService.create(createBarBeerDto);
  }

  @Get()
  findAll() {
    return this.barBeersService.findAll();
  }

  @Get('bar/:barId')
  findByBar(@Param('barId', ParseUUIDPipe) barId: string) {
    return this.barBeersService.findByBar(barId);
  }

  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.barBeersService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id', ParseUUIDPipe) id: string, @Body() updateBarBeerDto: UpdateBarBeerDto) {
    return this.barBeersService.update(id, updateBarBeerDto);
  }

  @Delete(':id')
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.barBeersService.remove(id);
  }
}
