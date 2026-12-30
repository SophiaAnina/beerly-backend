import { Controller, Get, Post, Body, Patch, Param, Delete, ParseUUIDPipe } from '@nestjs/common';
import { BeerServingsService } from './beer-servings.service';
import { CreateBeerServingDto } from './dto/create-beer-serving.dto';
import { UpdateBeerServingDto } from './dto/update-beer-serving.dto';
import { AdminOnly } from '../auth/admin-only.decorator';

@Controller('beer-servings')
export class BeerServingsController {
  constructor(private readonly beerServingsService: BeerServingsService) { }

  @AdminOnly()
  @Post()
  create(@Body() createBeerServingDto: CreateBeerServingDto) {
    return this.beerServingsService.create(createBeerServingDto);
  }

  @Get()
  findAll() {
    return this.beerServingsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.beerServingsService.findOne(id);
  }

  // web-route update
  @AdminOnly()
  @Patch(':id')
  update(@Param('id', ParseUUIDPipe) id: string, @Body() updateBeerServingDto: UpdateBeerServingDto) {
    return this.beerServingsService.update(id, updateBeerServingDto);
  }

  @AdminOnly()
  @Delete(':id')
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.beerServingsService.remove(id);
  }
}
