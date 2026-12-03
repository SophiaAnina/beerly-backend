import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity('beer_types')
export class BeerType {

    @PrimaryGeneratedColumn('uuid')
    beer_type_id: string;

    @Column({
        type: 'varchar',
        length: 50,
        unique: true,
    })
    beer_type_name: string;
}