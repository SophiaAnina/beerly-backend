import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { schemaOptions, uuidProp } from '../../common/mongoose';
import type { Bar } from '../../bars/entities/bar.entity';
import type { Atmosphere } from '../../atmospheres/entities/atmosphere.entity';
import type { Characteristic } from '../../characteristics/entities/characteristic.entity';

@Schema(schemaOptions({
    collection: 'bar_reviews',
    timestamps: { createdAt: 'bar_review_created', updatedAt: false },
}))
export class BarReview {
    @Prop(uuidProp)
    bar_review_id: string;

    // Hidden from responses; select it explicitly for ownership checks.
    @Prop({ type: String, required: true, select: false })
    user_id: string;

    @Prop({ type: String, required: true })
    bar_id: string;

    @Prop({ type: Number, required: true, min: 1, max: 5 })
    bar_rating: number;

    @Prop({ type: String, default: null, maxlength: 200 })
    bar_comment: string | null;

    @Prop({ type: [String], default: [] })
    atmosphere_ids: string[];

    @Prop({ type: [String], default: [] })
    characteristic_ids: string[];

    bar_review_created: Date;

    bar?: Bar;
    atmospheres?: Atmosphere[];
    characteristics?: Characteristic[];
}

export const BarReviewSchema = SchemaFactory.createForClass(BarReview);

BarReviewSchema.virtual('bar', {
    ref: 'Bar', localField: 'bar_id', foreignField: 'bar_id', justOne: true,
});
BarReviewSchema.virtual('atmospheres', {
    ref: 'Atmosphere', localField: 'atmosphere_ids', foreignField: 'atmosphere_id',
});
BarReviewSchema.virtual('characteristics', {
    ref: 'Characteristic', localField: 'characteristic_ids', foreignField: 'characteristic_id',
});
