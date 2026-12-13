import { Column, Entity, PrimaryGeneratedColumn, CreateDateColumn } from 'typeorm';
import { UserRole } from '../../user_role_enum';
@Entity()

export class User {
    @PrimaryGeneratedColumn('uuid')
    user_id: string;

    @Column({ type: 'varchar', length: 100 })
    name: string;

    @Column({ type: 'varchar', length: 100 })
    last_name: string;

    @Column({ type: 'date' })
    date_of_birth: string;

    @Column({ unique: true })
    email: string;

    @CreateDateColumn()
    created_at: Date;

    @Column({ type: 'timestamp', nullable: true })
    user_verified_at: Date | null;

    @Column({ type: 'timestamp', nullable: true })
    deleted_at: Date | null;

    @Column()
    hashed_password: string;

    @Column({ type: 'varchar', nullable: true })
    verification_key: string | null;

    @Column({ type: 'varchar', nullable: true })
    reset_password_key: string | null;

    @Column({ type: 'enum', enum: UserRole, default: UserRole.USER })
    user_role: UserRole;
}