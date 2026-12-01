import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity('beer_flavors')
export class BeerFlavor {

    @PrimaryGeneratedColumn('uuid')
    beer_flavor_id: string;

    @Column({
        type: 'varchar',
        length: 50,
        unique: true,
    })
    beer_flavor_name: string;
}