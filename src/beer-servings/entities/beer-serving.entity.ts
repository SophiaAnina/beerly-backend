import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { schemaOptions, uuidProp } from '../../common/mongoose';

@Schema(schemaOptions({ collection: 'beer_servings' }))
export class BeerServing {
    @Prop(uuidProp)
    beer_serving_id: string;

    @Prop({ type: String, required: true, unique: true, maxlength: 20 })
    beer_serving_name: string;
}

export const BeerServingSchema = SchemaFactory.createForClass(BeerServing);
