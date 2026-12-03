import { Column, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Brewery } from '../../breweries/entities/brewery.entity';
import { BeerFlavor } from '../../beer-flavors/entities/beer-flavor.entity';
import { BeerType } from '../../beer-types/entities/beer-type.entity';
import { BarBeer } from '../../bar-beers/entities/bar-beer.entity';

@Entity()
export class Beer {
    @PrimaryGeneratedColumn("uuid")
    beer_id: string;
    @Column()
    beer_name: string;
    @Column({ type: 'decimal', precision: 4, scale: 2, nullable: true })
    beer_abv: number;

    @ManyToOne(() => BeerFlavor, { nullable: false })
    @JoinColumn({ name: 'beer_flavor_id' })
    beer_flavor: BeerFlavor;



    @ManyToOne(() => Brewery, { nullable: false })
    @JoinColumn({ name: 'brewery_id' })
    brewery: Brewery;

    @ManyToOne(() => BeerType, { nullable: false })
    @JoinColumn({ name: 'beer_type_id' })
    beer_type: BeerType;

    @Column()
    beer_is_active: boolean;

    @OneToMany(() => BarBeer, (barBeer) => barBeer.beer)
    bar_beer: BarBeer[];
}