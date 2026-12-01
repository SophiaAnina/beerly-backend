import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity('atmospheres')
export class Atmosphere {

    @PrimaryGeneratedColumn('uuid')
    atmosphere_id: string;

    @Column({
        type: 'varchar',
        length: 50,
        unique: true,
    })
    atmosphere_name: string;
}