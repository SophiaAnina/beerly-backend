import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn, CreateDateColumn, Unique, UpdateDateColumn } from 'typeorm';
import { Bar } from '../../bars/entities/bar.entity';
import { Beer } from '../../beers/entities/beer.entity';
import { BeerServing } from '../../beer-servings/entities/beer-serving.entity';

const toNumber = { to: (v: number) => v, from: (v: string) => parseFloat(v) };
@Entity('bar_beer')
@Unique(['bar', 'beer', 'beer_serving', 'bar_beer_size'])
export class BarBeer {
    @PrimaryGeneratedColumn('uuid')
    bar_beer_id: string;

    @ManyToOne(() => Bar, (bar) => bar.bar_beer, { nullable: false })
    @JoinColumn({ name: 'bar_id' })
    bar: Bar;

    @ManyToOne(() => Beer, (beer) => beer.bar_beer, { nullable: false })
    @JoinColumn({ name: 'beer_id' })
    beer: Beer;

    @ManyToOne(() => BeerServing, { nullable: false })
    @JoinColumn({ name: 'beer_serving_id' })
    beer_serving: BeerServing;

    @Column({ type: 'decimal', precision: 5, scale: 1, transformer: toNumber })
    bar_beer_size: number;

    @Column({ type: 'decimal', precision: 8, scale: 2, transformer: toNumber })
    bar_beer_price: number;

    @CreateDateColumn()
    bar_beer_created: Date;

    @UpdateDateColumn({ nullable: true })
    bar_beer_updated: Date;

    @Column({ type: 'boolean', default: true })
    bar_beer_is_active: boolean;
}




