import { NotFoundError } from "../../errors/not-found.error";
import { forbiddenError } from "../../errors/forbidden.error";
import { businessRuleError } from "../../errors/business-rule.error";
import { corsoModel } from "../corso/corso.model";
import { userModel } from "../user/user.model";
import { User } from "../user/user.entity";
import { Assegnazione, Stato } from "./assegnazione.entity";
import { assegnazioneModel } from "./assegnazione.model";

export type AssegnazioneFilters = {
  stato?: Stato,
  categoria?: string,
  corsoId?: string,
  dipendenteId?: string,
  scadenzaDa?: string,
  scadenzaA?: string
};

export const oggi = (): string => {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};

export class AssegnazioneService {
  // le assegnazioni non completate con scadenza passata diventano "Scaduto"
  private async aggiornaScadute() {
    await assegnazioneModel.updateMany(
      { stato: 'Assegnato', dataScadenza: { $lt: oggi() } },
      { stato: 'Scaduto' }
    );
  }

  private async load(id: string, requester?: User) {
    await this.aggiornaScadute();
    const assegnazione = await assegnazioneModel.findById(id);
    if (!assegnazione) throw new NotFoundError();
    // un dipendente non può accedere alle assegnazioni di altri dipendenti
    if (requester?.role === 'dipendente' && String(assegnazione.dipendente) !== requester.id) {
      throw new forbiddenError('Non puoi accedere alle assegnazioni di altri dipendenti');
    }
    return assegnazione;
  }

  async list(filters: AssegnazioneFilters, requester: User): Promise<Assegnazione[]> {
    await this.aggiornaScadute();

    const query: any = {};
    if (filters.stato) query.stato = filters.stato;
    if (filters.corsoId) query.corso = filters.corsoId;
    if (requester.role === 'dipendente') {
      // il filtro dipendente è ignorato: ognuno vede solo le proprie
      query.dipendente = requester.id;
    } else if (filters.dipendenteId) {
      query.dipendente = filters.dipendenteId;
    }
    if (filters.scadenzaDa || filters.scadenzaA) {
      query.dataScadenza = {
        ...(filters.scadenzaDa ? { $gte: filters.scadenzaDa } : {}),
        ...(filters.scadenzaA ? { $lte: filters.scadenzaA } : {})
      };
    }
    if (filters.categoria) {
      const corsi = await corsoModel.find({ categoria: filters.categoria }).select('_id');
      const ids = corsi.map(c => String(c._id));
      if (query.corso) {
        if (!ids.includes(String(query.corso))) return [];
      } else {
        query.corso = { $in: ids };
      }
    }

    return assegnazioneModel.find(query)
      .populate('corso')
      .populate('dipendente')
      .sort({ dataScadenza: 1, _id: 1 }) as any;
  }

  async getById(id: string, requester: User): Promise<Assegnazione> {
    const assegnazione = await this.load(id, requester);
    return assegnazione.populate(['corso', 'dipendente']) as any;
  }

  async add(data: { corsoId: string, dipendenteId: string, dataAssegnazione?: string, dataScadenza: string }): Promise<Assegnazione> {
    const corso = await corsoModel.findById(data.corsoId);
    if (!corso) throw new NotFoundError();
    if (!corso.attivo) {
      throw new businessRuleError('Un corso non attivo non può essere usato per nuove assegnazioni');
    }

    const dipendente = await userModel.findById(data.dipendenteId);
    if (!dipendente || dipendente.role !== 'dipendente') {
      throw new NotFoundError();
    }

    const dataAssegnazione = data.dataAssegnazione ?? oggi();
    if (data.dataScadenza < dataAssegnazione) {
      throw new businessRuleError('La data di scadenza non può essere precedente alla data di assegnazione');
    }

    const filtroDuplicata: any = {
      corso: data.corsoId, dipendente: data.dipendenteId, stato: { $in: ['Assegnato', 'Scaduto'] }
    };
    const duplicata = await assegnazioneModel.findOne(filtroDuplicata);
    if (duplicata) {
      throw new businessRuleError('Il dipendente ha già questo corso assegnato e non ancora completato', 409);
    }

    const created: any = await assegnazioneModel.create({
      corso: data.corsoId,
      dipendente: data.dipendenteId,
      dataAssegnazione,
      dataScadenza: data.dataScadenza,
      stato: data.dataScadenza < oggi() ? 'Scaduto' : 'Assegnato',
      dataCompletamento: null
    } as any);
    return created.populate(['corso', 'dipendente']) as any;
  }

  async update(id: string, data: { dataScadenza?: string, stato?: Stato, dataCompletamento?: string }): Promise<Assegnazione> {
    const assegnazione = await this.load(id);

    const dataScadenza = data.dataScadenza ?? assegnazione.dataScadenza;
    if (dataScadenza < assegnazione.dataAssegnazione) {
      throw new businessRuleError('La data di scadenza non può essere precedente alla data di assegnazione');
    }

    let stato = data.stato ?? assegnazione.stato;
    let dataCompletamento: string | null = data.dataCompletamento ?? assegnazione.dataCompletamento;

    if (stato === 'Completato') {
      dataCompletamento = dataCompletamento ?? oggi();
      if (dataCompletamento < assegnazione.dataAssegnazione) {
        throw new businessRuleError('La data di completamento non può essere precedente alla data di assegnazione');
      }
    } else {
      // la data di completamento ha senso solo per un'assegnazione completata
      if (data.dataCompletamento) {
        throw new businessRuleError('La data di completamento è ammessa solo per assegnazioni completate');
      }
      dataCompletamento = null;
      if (stato === 'Assegnato' || stato === 'Scaduto') {
        stato = dataScadenza < oggi() ? 'Scaduto' : 'Assegnato';
      }
    }

    assegnazione.set({ dataScadenza, stato, dataCompletamento });
    await assegnazione.save();
    return assegnazione.populate(['corso', 'dipendente']) as any;
  }

  async complete(id: string, requester: User): Promise<Assegnazione> {
    const assegnazione = await this.load(id, requester);
    if (String(assegnazione.dipendente) !== requester.id) {
      throw new forbiddenError('Puoi segnare come completati solo i corsi assegnati a te');
    }
    if (assegnazione.stato === 'Completato') {
      throw new businessRuleError('Il corso è già stato completato', 409);
    }
    if (assegnazione.stato === 'Annullato') {
      throw new businessRuleError('Un\'assegnazione annullata non può essere completata', 409);
    }

    assegnazione.set({ stato: 'Completato', dataCompletamento: oggi() });
    await assegnazione.save();
    return assegnazione.populate(['corso', 'dipendente']) as any;
  }

  async cancel(id: string): Promise<Assegnazione> {
    const assegnazione = await this.load(id);
    if (assegnazione.stato === 'Completato') {
      throw new businessRuleError('Un\'assegnazione completata non può essere annullata', 409);
    }
    assegnazione.set({ stato: 'Annullato', dataCompletamento: null });
    await assegnazione.save();
    return assegnazione.populate(['corso', 'dipendente']) as any;
  }

  async remove(id: string): Promise<void> {
    const assegnazione = await this.load(id);
    if (assegnazione.stato === 'Completato') {
      throw new businessRuleError('Un\'assegnazione completata non può essere eliminata', 409);
    }
    await assegnazione.deleteOne();
  }
}

export default new AssegnazioneService();
