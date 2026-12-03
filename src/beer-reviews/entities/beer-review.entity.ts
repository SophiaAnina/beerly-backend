import {
    Entity, PrimaryGeneratedColumn, Column, CreateDateColumn,
    ManyToOne, JoinColumn, ManyToMany, JoinTable, Check,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { BarBeer } from '../../bar-beers/entities/bar-beer.entity';
import { BeerFlavor } from '../../beer-flavors/entities/beer-flavor.entity';

@Entity('beer_reviews')
@Check('"beer_rating" BETWEEN 1 AND 5')
export class BeerReview {
    @PrimaryGeneratedColumn('uuid')
    beer_review_id: string;

    @ManyToOne(() => User, { nullable: false })
    @JoinColumn({ name: 'user_id' })
    user: User;

    @ManyToOne(() => BarBeer, { nullable: false })
    @JoinColumn({ name: 'bar_beer_id' })
    bar_beer: BarBeer;

    @Column({ type: 'smallint' })
    beer_rating: number;

    @Column({ type: 'varchar', length: 200, nullable: true })
    beer_comment: string | null;

    @ManyToMany(() => BeerFlavor)
    @JoinTable({
        name: 'beer_review_flavors',
        joinColumn: { name: 'beer_review_id', referencedColumnName: 'beer_review_id' },
        inverseJoinColumn: { name: 'beer_flavor_id', referencedColumnName: 'beer_flavor_id' },
    })
    beer_flavors: BeerFlavor[];

    @CreateDateColumn()
    beer_review_created: Date;
}