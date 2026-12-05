import {
  Controller, Get, Post, Body, Patch, Param, Delete, ParseUUIDPipe,
} from '@nestjs/common';
import { BarReviewsService } from './bar-reviews.service';
import { CreateBarReviewDto } from './dto/create-bar-review.dto';
import { UpdateBarReviewDto } from './dto/update-bar-review.dto';
import { AdminOnly } from '../auth/roles.decorator';


@Controller('bar-reviews')
export class BarReviewsController {
  constructor(private readonly barReviewsService: BarReviewsService) { }

  @Post()
  create(@Body() createBarReviewDto: CreateBarReviewDto) {
    // TODO: replace dto.user_id with req.user.user_id once auth is in
    return this.barReviewsService.create(createBarReviewDto, createBarReviewDto.user_id);
  }

  @Get()
  findAll() {
    return this.barReviewsService.findAll();
  }



  @Get('bar/:barId')
  findByBar(@Param('barId', ParseUUIDPipe) barId: string) {
    return this.barReviewsService.findByBar(barId);
  }

  @Get('rating/:barRating')
  findByRating(@Param('barRating') barRating: number) {
    return this.barReviewsService.findByRating(barRating);
  }


  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.barReviewsService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateBarReviewDto: UpdateBarReviewDto,
  ) {
    return this.barReviewsService.update(id, updateBarReviewDto);
  }

  @AdminOnly()
  @Delete(':id')
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.barReviewsService.remove(id);
  }
}