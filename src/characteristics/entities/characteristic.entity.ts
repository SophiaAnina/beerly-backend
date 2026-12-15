import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { schemaOptions, uuidProp } from '../../common/mongoose';

@Schema(schemaOptions({ collection: 'characteristics' }))
export class Characteristic {
    @Prop(uuidProp)
    characteristic_id: string;

    @Prop({ type: String, required: true, unique: true, maxlength: 50 })
    characteristic_name: string;
}

export const CharacteristicSchema = SchemaFactory.createForClass(Characteristic);
