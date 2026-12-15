import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { schemaOptions, uuidProp } from '../../common/mongoose';
import type { Atmosphere } from '../../atmospheres/entities/atmosphere.entity';
import type { Characteristic } from '../../characteristics/entities/characteristic.entity';

@Schema(schemaOptions({ collection: 'bars', timestamps: { createdAt: 'created_at', updatedAt: false } }))
export class Bar {
    @Prop(uuidProp)
    bar_id: string;

    @Prop({ type: String, required: true, maxlength: 100 })
    bar_name: string;

    @Prop({ type: String, required: true, maxlength: 100 })
    bar_address: string;

    @Prop({ type: Number, required: true })
    bar_latitude: number;

    @Prop({ type: Number, required: true })
    bar_longitude: number;

    // user_id of the creator
    @Prop({ type: String, required: true, maxlength: 100 })
    created_by: string;

    created_at: Date;

    @Prop({ type: Date, default: null })
    deleted_at: Date | null;

    @Prop({ type: Boolean, default: false })
    is_verified: boolean;

    @Prop({ type: Date, default: null })
    verified_at: Date | null;

    @Prop({ type: [String], default: [] })
    atmosphere_ids: string[];

    @Prop({ type: [String], default: [] })
    characteristic_ids: string[];

    atmospheres?: Atmosphere[];
    characteristics?: Characteristic[];
}

export const BarSchema = SchemaFactory.createForClass(Bar);

BarSchema.virtual('atmospheres', {
    ref: 'Atmosphere', localField: 'atmosphere_ids', foreignField: 'atmosphere_id',
});
BarSchema.virtual('characteristics', {
    ref: 'Characteristic', localField: 'characteristic_ids', foreignField: 'characteristic_id',
});
