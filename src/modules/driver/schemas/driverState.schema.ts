import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types, Schema as MongooseSchema } from 'mongoose';
import { DriverStatus } from '../../../common/constants';

export type DriverStateDocument = DriverState & Document;

@Schema({ timestamps: true })
export class DriverState {
  @Prop({ type: MongooseSchema.Types.ObjectId, required: true, unique: true, index: true })
  driverId: Types.ObjectId | string;

  @Prop({
    required: true,
    enum: [DriverStatus.OFFLINE, DriverStatus.ONLINE, DriverStatus.ON_TRIP],
    default: DriverStatus.OFFLINE,
  })
  status: string;

  @Prop({ type: String, default: null })
  activeTripId: string | null;

  @Prop({ required: true })
  vehicleType: string;

  updatedAt: Date;
}

export const DriverStateSchema = SchemaFactory.createForClass(DriverState);

// Indexes for efficient queries
DriverStateSchema.index({ driverId: 1 }); // Already unique, but explicit index
DriverStateSchema.index({ status: 1 }); // Find drivers by status (ONLINE, OFFLINE, ON_TRIP)
DriverStateSchema.index({ status: 1, updatedAt: -1 }); // Active drivers sorted by update time

