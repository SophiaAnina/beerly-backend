import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { UserRole } from '../../user_role_enum';
import { schemaOptions, uuidProp } from '../../common/mongoose';

@Schema(schemaOptions({ collection: 'users', timestamps: { createdAt: 'created_at', updatedAt: false } }))
export class User {
    @Prop(uuidProp)
    user_id: string;

    @Prop({ type: String, required: true, maxlength: 100 })
    name: string;

    @Prop({ type: String, required: true, maxlength: 100 })
    last_name: string;

    @Prop({ type: String, required: true })
    date_of_birth: string;

    @Prop({ type: String, required: true, unique: true })
    email: string;

    created_at: Date;

    @Prop({ type: Date, default: null })
    user_verified_at: Date | null;

    @Prop({ type: Date, default: null })
    deleted_at: Date | null;

    @Prop({ type: String, required: true, select: false })
    hashed_password: string;

    @Prop({ type: String, default: null, select: false })
    verification_key: string | null;

    @Prop({ type: String, default: null, select: false })
    reset_password_key: string | null;

    @Prop({ type: String, enum: Object.values(UserRole), default: UserRole.USER })
    user_role: UserRole;
}

export const UserSchema = SchemaFactory.createForClass(User);
