import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity('beer_servings')
export class BeerServing {

    @PrimaryGeneratedColumn('uuid')
    beer_serving_id: string;

    @Column({
        type: 'varchar',
        length: 20,
        unique: true,
    })
    beer_serving_name: string;
}