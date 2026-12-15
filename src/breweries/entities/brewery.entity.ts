import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { schemaOptions, uuidProp } from '../../common/mongoose';

@Schema(schemaOptions({ collection: 'breweries' }))
export class Brewery {
    @Prop(uuidProp)
    brewery_id: string;

    @Prop({ type: String, required: true, unique: true, maxlength: 200 })
    brewery_name: string;
}

export const BrewerySchema = SchemaFactory.createForClass(Brewery);
