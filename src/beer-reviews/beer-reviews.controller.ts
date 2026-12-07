import { Controller, Get, Post, Body, Patch, Param, Delete, ParseUUIDPipe, UseGuards, Req } from '@nestjs/common';
import { BeerReviewsService } from './beer-reviews.service';
import { CreateBeerReviewDto } from './dto/create-beer-review.dto';
import { UpdateBeerReviewDto } from './dto/update-beer-review.dto';
import { AuthGuard } from '../auth/auth.guard';
import type { AuthenticatedRequest } from '../auth/auth.guard';

@Controller('beer-reviews')
export class BeerReviewsController {
  constructor(private readonly beerReviewsService: BeerReviewsService) { }

  @UseGuards(AuthGuard)
  @Post()
  create(@Body() createBeerReviewDto: CreateBeerReviewDto, @Req() req: AuthenticatedRequest) {
    return this.beerReviewsService.create(createBeerReviewDto, req.user.id);
  }

  @Get()
  findAll() {
    return this.beerReviewsService.findAll();
  }

  // this should be under bar-beers or beers probably?
  @Get('beerFlavor/:beerFlavorId')
  findByBeerFlavor(@Param('beerFlavorId', ParseUUIDPipe) beerFlavorId: string) {
    return this.beerReviewsService.findByBeerFlavor(beerFlavorId);
  }



  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.beerReviewsService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(AuthGuard)
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateBeerReviewDto: UpdateBeerReviewDto,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.beerReviewsService.update(id, updateBeerReviewDto, req.user);
  }

  @UseGuards(AuthGuard)
  @Delete(':id')
  remove(@Param('id', ParseUUIDPipe) id: string, @Req() req: AuthenticatedRequest) {
    return this.beerReviewsService.remove(id, req.user);
  }
}
