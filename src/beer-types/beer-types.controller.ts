import { Controller, Get, Post, Body, Patch, Param, Delete, ParseUUIDPipe } from '@nestjs/common';
import { BeerTypesService } from './beer-types.service';
import { CreateBeerTypeDto } from './dto/create-beer-type.dto';
import { UpdateBeerTypeDto } from './dto/update-beer-type.dto';
import { AdminOnly } from '../auth/admin-only.decorator';

@Controller('beer-types')
export class BeerTypesController {
  constructor(private readonly beerTypesService: BeerTypesService) { }

  @AdminOnly()
  @Post()
  create(@Body() createBeerTypeDto: CreateBeerTypeDto) {
    return this.beerTypesService.create(createBeerTypeDto);
  }

  @Get()
  findAll() {
    return this.beerTypesService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.beerTypesService.findOne(id);
  }

  // web-route update
  @AdminOnly()
  @Patch(':id')
  update(@Param('id', ParseUUIDPipe) id: string, @Body() updateBeerTypeDto: UpdateBeerTypeDto) {
    return this.beerTypesService.update(id, updateBeerTypeDto);
  }

  @AdminOnly()
  @Delete(':id')
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.beerTypesService.remove(id);
  }
}
