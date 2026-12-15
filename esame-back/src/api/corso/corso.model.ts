import { model, Schema } from "mongoose";
import { Corso } from "./corso.entity";

const corsoSchema = new Schema<Corso>({
  titolo: String,
  descrizione: { type: String, default: '' },
  categoria: String,
  durataOre: Number,
  obbligatorio: { type: Boolean, default: false },
  attivo: { type: Boolean, default: true }
});

corsoSchema.set('toJSON', {
  virtuals: true,
  transform: (_, ret: any) => {
    delete ret._id;
    delete ret.__v;
    return ret;
  }
});

corsoSchema.set('toObject', {
  virtuals: true,
  transform: (_, ret: any) => {
    delete ret._id;
    delete ret.__v;
    return ret;
  }
});

export const corsoModel = model<Corso>('Corso', corsoSchema);
