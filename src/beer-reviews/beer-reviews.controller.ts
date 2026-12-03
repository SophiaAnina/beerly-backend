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

  // Declared before ':id' routes so "mine" is not parsed as an id
  @UseGuards(AuthGuard)
  @Get('mine')
  findMine(@Req() req: AuthenticatedRequest) {
    return this.beerReviewsService.findByUser(req.user.id);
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
  update(@Param('id', ParseUUIDPipe) id: string, @Body() updateBeerReviewDto: UpdateBeerReviewDto) {
    return this.beerReviewsService.update(id, updateBeerReviewDto);
  }

  @Delete(':id')
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.beerReviewsService.remove(id);
  }
}
