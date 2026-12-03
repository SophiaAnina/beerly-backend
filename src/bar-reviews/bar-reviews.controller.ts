import {
  Controller, Get, Post, Body, Patch, Param, Delete, ParseUUIDPipe, UseGuards, Req,
} from '@nestjs/common';
import { BarReviewsService } from './bar-reviews.service';
import { CreateBarReviewDto } from './dto/create-bar-review.dto';
import { UpdateBarReviewDto } from './dto/update-bar-review.dto';
import { AuthGuard } from '../auth/auth.guard';
import type { AuthenticatedRequest } from '../auth/auth.guard';


@Controller('bar-reviews')
export class BarReviewsController {
  constructor(private readonly barReviewsService: BarReviewsService) { }

  @UseGuards(AuthGuard)
  @Post()
  create(@Body() createBarReviewDto: CreateBarReviewDto, @Req() req: AuthenticatedRequest) {
    return this.barReviewsService.create(createBarReviewDto, req.user.id);
  }

  @Get()
  findAll() {
    return this.barReviewsService.findAll();
  }



  // Declared before ':id' routes so "mine" is not parsed as an id
  @UseGuards(AuthGuard)
  @Get('mine')
  findMine(@Req() req: AuthenticatedRequest) {
    return this.barReviewsService.findByUser(req.user.id);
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

  @Delete(':id')
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.barReviewsService.remove(id);
  }
}