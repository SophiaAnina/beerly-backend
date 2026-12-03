import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity('breweries')
export class Brewery {

    @PrimaryGeneratedColumn('uuid')
    brewery_id: string;

    @Column({
        type: 'varchar',
        length: 200,
        unique: true,
    })
    brewery_name: string;
}