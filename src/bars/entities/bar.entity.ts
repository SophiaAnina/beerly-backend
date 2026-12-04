import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, JoinTable, ManyToMany, OneToMany } from 'typeorm';
import { BarBeer } from '../../bar-beers/entities/bar-beer.entity';
import { Atmosphere } from '../../atmospheres/entities/atmosphere.entity';
import { Characteristic } from '../../characteristics/entities/characteristic.entity';
import { BarBeer } from '../../bar-beers/entities/bar-beer.entity';
import { User } from '../../users/entities/user.entity';

@Entity()
export class Bar {
    @PrimaryGeneratedColumn('uuid')
    bar_id: string;

    @Column({ type: 'varchar', length: 100 })
    bar_name: string;

    @Column(
        { type: 'varchar', length: 100 })
    bar_address: string;

    @Column({ type: 'decimal', precision: 10, scale: 8, nullable: false })
    bar_latitude: number;

    @Column({ type: 'decimal', precision: 11, scale: 8, nullable: false })
    bar_longitude: number;

    // add a join to user : created by
    @OneToMany(() => User, (user) => user.user_id)
    @Column({ type: 'varchar', length: 100 })
    created_by: string;

    @CreateDateColumn()
    created_at: Date;

    @Column({ type: 'timestamp', nullable: true })
    deleted_at: Date | null;

    @Column({ type: 'boolean', default: false })
    is_verified: boolean;

    

    // add a join to user : which admin verified it 
    @Column({ type: 'timestamp', nullable: true })
    verified_at: Date | null;

    @ManyToMany(() => Atmosphere)
    @JoinTable({
        name: 'bar_atmospheres',
        joinColumn: {
            name: 'bar_id',
            referencedColumnName: 'bar_id',
        },
        inverseJoinColumn: {
            name: 'atmosphere_id',
            referencedColumnName: 'atmosphere_id',
        },

    })
    atmospheres: Atmosphere[];

    @ManyToMany(() => Characteristic)
    @JoinTable({
        name: 'bar_characteristics',
        joinColumn: { name: 'bar_id', referencedColumnName: 'bar_id' },
        inverseJoinColumn: { name: 'characteristic_id', referencedColumnName: 'characteristic_id' },
    })
    characteristics: Characteristic[];

    @OneToMany(() => BarBeer, (barBeer) => barBeer.bar)
    bar_beer: BarBeer[];
}
