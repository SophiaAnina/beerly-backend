import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { schemaOptions, uuidProp } from '../../common/mongoose';

@Schema(schemaOptions({ collection: 'beer_flavors' }))
export class BeerFlavor {
    @Prop(uuidProp)
    beer_flavor_id: string;

    @Prop({ type: String, required: true, unique: true, maxlength: 50 })
    beer_flavor_name: string;
}

export const BeerFlavorSchema = SchemaFactory.createForClass(BeerFlavor);
