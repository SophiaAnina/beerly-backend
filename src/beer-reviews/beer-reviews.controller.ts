import { Controller, Get, Post, Body, Patch, Param, Delete, ParseUUIDPipe } from '@nestjs/common';
import { AdminOnly } from '../auth/roles.decorator';
import { BeerReviewsService } from './beer-reviews.service';
import { CreateBeerReviewDto } from './dto/create-beer-review.dto';
import { UpdateBeerReviewDto } from './dto/update-beer-review.dto';

@Controller('beer-reviews')
export class BeerReviewsController {
  constructor(private readonly beerReviewsService: BeerReviewsService) { }

  @Post()
  create(@Body() createBeerReviewDto: CreateBeerReviewDto) {
    // TODO: replace dto.user_id with req.user.user_id once auth is in
    return this.beerReviewsService.create(createBeerReviewDto, createBeerReviewDto.user_id);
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
  update(@Param('id', ParseUUIDPipe) id: string, @Body() updateBeerReviewDto: UpdateBeerReviewDto) {
    return this.beerReviewsService.update(id, updateBeerReviewDto);
  }

  @AdminOnly()
  @Delete(':id')
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.beerReviewsService.remove(id);
  }
}
