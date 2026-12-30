import { Controller, Get, Post, Body, Patch, Param, Delete, ParseUUIDPipe } from '@nestjs/common';
import { BreweriesService } from './breweries.service';
import { CreateBreweryDto } from './dto/create-brewery.dto';
import { UpdateBreweryDto } from './dto/update-brewery.dto';
import { AdminOnly } from '../auth/admin-only.decorator';

@Controller('breweries')
export class BreweriesController {
  constructor(private readonly breweriesService: BreweriesService) { }

  @AdminOnly()
  @Post()
  create(@Body() createBreweryDto: CreateBreweryDto) {
    return this.breweriesService.create(createBreweryDto);
  }

  @Get()
  findAll() {
    return this.breweriesService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.breweriesService.findOne(id);
  }

  // web-route update
  @AdminOnly()
  @Patch(':id')
  update(@Param('id', ParseUUIDPipe) id: string, @Body() updateBreweryDto: UpdateBreweryDto) {
    return this.breweriesService.update(id, updateBreweryDto);
  }

  @AdminOnly()
  @Delete(':id')
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.breweriesService.remove(id);
  }
}
