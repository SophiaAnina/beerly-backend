import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn, IsNull, CreateDateColumn } from 'typeorm';
import { Bar } from '../../bars/entities/bar.entity';
import { Beer } from '../../beers/entities/beer.entity';
import { BeerServing } from '../../beer-servings/entities/beer-serving.entity';

@Entity()
export class BarBeer {
    @PrimaryGeneratedColumn('uuid')
    bar_beer_id: string;

    @ManyToOne(() => Bar, { nullable: false })
    @JoinColumn({ name: 'bar_id' })
    bar: Bar;

    @ManyToOne(() => Beer, { nullable: false })
    @JoinColumn({ name: 'beer_id' })
    beer: Beer;

    @ManyToOne(() => BeerServing, { nullable: false })
    @JoinColumn({ name: 'beer_serving_id' })
    beer_serving: BeerServing;

    @Column()
    bar_beer_size: number;

    @Column()
    bar_beer_price: number;

    @CreateDateColumn()
    bar_beer_created: Date;

    @Column({ type: 'timestamp', nullable: true })
    bar_beer_updated: Date;

    @Column()
    bar_beer_is_active: boolean;
}




