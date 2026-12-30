import { Controller, Get, Post, Body, Patch, Param, Delete, ParseUUIDPipe } from '@nestjs/common';
import { AtmospheresService } from './atmospheres.service';
import { CreateAtmosphereDto } from './dto/create-atmosphere.dto';
import { UpdateAtmosphereDto } from './dto/update-atmosphere.dto';
import { AdminOnly } from '../auth/admin-only.decorator';

@Controller('atmospheres')
export class AtmospheresController {
  constructor(private readonly atmospheresService: AtmospheresService) { }

  @AdminOnly()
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

  // web-route update patch and delete
  @AdminOnly()
  @Patch(':id')
  update(@Param('id', ParseUUIDPipe) id: string, @Body() updateAtmosphereDto: UpdateAtmosphereDto) {
    return this.atmospheresService.update(id, updateAtmosphereDto);
  }


  @AdminOnly()
  @Delete(':id')
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.atmospheresService.remove(id);
  }
}
