import {
    Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn, ManyToMany, JoinTable, Check,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { Bar } from '../../bars/entities/bar.entity';
import { Atmosphere } from '../../atmospheres/entities/atmosphere.entity';
import { Characteristic } from '../../characteristics/entities/characteristic.entity';


@Entity()
@Check('"bar_rating" BETWEEN 1 AND 5')
export class BarReview {
    @PrimaryGeneratedColumn('uuid')
    bar_review_id: string;

    @ManyToOne(() => User, { nullable: false })
    @JoinColumn({ name: 'user_id' })
    user: User;

    @ManyToOne(() => Bar, { nullable: false })
    @JoinColumn({ name: 'bar_id' })
    bar: Bar;

    @Column({ type: 'smallint' })
    bar_rating: number;

    @Column({ type: 'varchar', length: 200, nullable: true })
    bar_comment: string | null;

    @ManyToMany(() => Atmosphere)
    @JoinTable({
        name: 'bar_review_atmospheres',
        joinColumn: { name: 'bar_review_id', referencedColumnName: 'bar_review_id' },
        inverseJoinColumn: { name: 'atmosphere_id', referencedColumnName: 'atmosphere_id' },
    })
    atmospheres: Atmosphere[];

    @ManyToMany(() => Characteristic)
    @JoinTable({
        name: 'bar_review_characteristics',
        joinColumn: { name: 'bar_review_id', referencedColumnName: 'bar_review_id' },
        inverseJoinColumn: { name: 'characteristic_id', referencedColumnName: 'characteristic_id' },
    })
    characteristics: Characteristic[];

    @CreateDateColumn()
    bar_review_created: Date;
}
