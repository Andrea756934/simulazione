import { model, Schema } from "mongoose";
import { Assegnazione } from "./assegnazione.entity";

// le date sono salvate come stringhe YYYY-MM-DD, confrontabili direttamente
const assegnazioneSchema = new Schema<Assegnazione>({
  corso: { type: Schema.Types.ObjectId, ref: 'Corso', required: true } as any,
  dipendente: { type: Schema.Types.ObjectId, ref: 'User', required: true } as any,
  dataAssegnazione: String,
  dataScadenza: String,
  stato: { type: String, default: 'Assegnato' },
  dataCompletamento: { type: String, default: null }
});

assegnazioneSchema.set('toJSON', {
  virtuals: true,
  transform: (_, ret: any) => {
    delete ret._id;
    delete ret.__v;
    return ret;
  }
});

assegnazioneSchema.set('toObject', {
  virtuals: true,
  transform: (_, ret: any) => {
    delete ret._id;
    delete ret.__v;
    return ret;
  }
});

export const assegnazioneModel = model<Assegnazione>('AssegnazioneCorso', assegnazioneSchema);
