import { Controller, Get, Post, Body, Patch, Param, Delete, ParseUUIDPipe } from '@nestjs/common';
import { AdminOnly } from '../auth/roles.decorator';
import { BarBeersService } from './bar-beers.service';
import { CreateBarBeerDto } from './dto/create-bar-beer.dto';
import { UpdateBarBeerDto } from './dto/update-bar-beer.dto';

@Controller('bar-beers')
export class BarBeersController {
  constructor(private readonly barBeersService: BarBeersService) { }

  @AdminOnly()
  @Post()
  create(@Body() createBarBeerDto: CreateBarBeerDto) {
    return this.barBeersService.create(createBarBeerDto);
  }

  @Get()
  findAll() {
    return this.barBeersService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.barBeersService.findOne(id);
  }

  @AdminOnly()
  @Patch(':id')
  update(@Param('id', ParseUUIDPipe) id: string, @Body() updateBarBeerDto: UpdateBarBeerDto) {
    return this.barBeersService.update(id, updateBarBeerDto);
  }

  @AdminOnly()
  @Delete(':id')
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.barBeersService.remove(id);
  }
}
