import { NotFoundError } from "../../errors/not-found.error";
import { businessRuleError } from "../../errors/business-rule.error";
import { assegnazioneModel } from "../assegnazione/assegnazione.model";
import { Corso } from "./corso.entity";
import { corsoModel } from "./corso.model";

export class CorsoService {
  async list(filters: { categoria?: string, attivo?: boolean } = {}): Promise<Corso[]> {
    const query: any = {};
    if (filters.categoria) query.categoria = filters.categoria;
    if (filters.attivo !== undefined) query.attivo = filters.attivo;

    return corsoModel.find(query).sort({ titolo: 1 });
  }

  async categorie(): Promise<string[]> {
    const categorie = await corsoModel.distinct('categoria');
    return categorie.sort((a, b) => a.localeCompare(b));
  }

  async getById(id: string): Promise<Corso> {
    const corso = await corsoModel.findById(id);
    if (!corso) throw new NotFoundError();
    return corso;
  }

  async add(corso: Omit<Corso, 'id'>): Promise<Corso> {
    return corsoModel.create(corso);
  }

  async update(id: string, data: Partial<Omit<Corso, 'id'>>): Promise<Corso> {
    // eventuali campi omessi restano invariati
    const defined = Object.fromEntries(Object.entries(data).filter(([_, v]) => v !== undefined));
    const corso = await corsoModel.findByIdAndUpdate(id, defined, { new: true });
    if (!corso) throw new NotFoundError();
    return corso;
  }

  async deactivate(id: string): Promise<Corso> {
    return this.update(id, { attivo: false });
  }

  async remove(id: string): Promise<void> {
    const corso = await corsoModel.findById(id);
    if (!corso) throw new NotFoundError();

    const assegnazioni = await assegnazioneModel.countDocuments({ corso: id } as any);
    if (assegnazioni > 0) {
      throw new businessRuleError('Un corso con assegnazioni non può essere eliminato');
    }
    await corso.deleteOne();
  }
}

export default new CorsoService();
