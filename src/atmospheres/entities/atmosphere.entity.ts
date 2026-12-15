import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { schemaOptions, uuidProp } from '../../common/mongoose';

@Schema(schemaOptions({ collection: 'atmospheres' }))
export class Atmosphere {
    @Prop(uuidProp)
    atmosphere_id: string;

    @Prop({ type: String, required: true, unique: true, maxlength: 50 })
    atmosphere_name: string;
}

export const AtmosphereSchema = SchemaFactory.createForClass(Atmosphere);
