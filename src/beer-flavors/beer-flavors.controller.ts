import { Controller, Get, Post, Body, Patch, Param, Delete, ParseUUIDPipe } from '@nestjs/common';
import { BeerFlavorsService } from './beer-flavors.service';
import { CreateBeerFlavorDto } from './dto/create-beer-flavor.dto';
import { UpdateBeerFlavorDto } from './dto/update-beer-flavor.dto';

@Controller('beer-flavors')
export class BeerFlavorsController {
  constructor(private readonly beerFlavorsService: BeerFlavorsService) { }

  @Post()
  create(@Body() createBeerFlavorDto: CreateBeerFlavorDto) {
    return this.beerFlavorsService.create(createBeerFlavorDto);
  }

  @Get()
  findAll() {
    return this.beerFlavorsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.beerFlavorsService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id', ParseUUIDPipe) id: string, @Body() updateBeerFlavorDto: UpdateBeerFlavorDto) {
    return this.beerFlavorsService.update(id, updateBeerFlavorDto);
  }

  @Delete(':id')
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.beerFlavorsService.remove(id);
  }
}
