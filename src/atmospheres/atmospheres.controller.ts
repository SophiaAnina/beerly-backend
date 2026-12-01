import { Controller, Get, Post, Body, Patch, Param, Delete, ParseUUIDPipe } from '@nestjs/common';
import { AtmospheresService } from './atmospheres.service';
import { CreateAtmosphereDto } from './dto/create-atmosphere.dto';
import { UpdateAtmosphereDto } from './dto/update-atmosphere.dto';

@Controller('atmospheres')
export class AtmospheresController {
  constructor(private readonly atmospheresService: AtmospheresService) { }

  @Post()
  create(@Body() createAtmosphereDto: CreateAtmosphereDto) {
    return this.atmospheresService.create(createAtmosphereDto);
  }

  @Get()
  findAll() {
    return this.atmospheresService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.atmospheresService.findOne(id);
  }

  // @Patch(':id')
  // update(@Param('id', ParseUUIDPipe) id: string, @Body() updateAtmosphereDto: UpdateAtmosphereDto) {
  //   return this.atmospheresService.update(+id, updateAtmosphereDto);
  // }

  // @Delete(':id')
  // remove(@Param('id', ParseUUIDPipe) id: string) {
  //   return this.atmospheresService.remove(+id);
  // }
}
