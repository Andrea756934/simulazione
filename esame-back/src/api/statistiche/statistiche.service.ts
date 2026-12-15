import { assegnazioneModel } from "../assegnazione/assegnazione.model";
import { StatisticaAcademy } from "./statistiche.entity";

export class StatisticheService {
  async academy(filters: { mese?: string, categoria?: string, dipendenteId?: string }): Promise<StatisticaAcademy[]> {
    const query: any = { stato: { $ne: 'Annullato' } };
    if (filters.dipendenteId) query.dipendente = filters.dipendenteId;
    if (filters.mese) {
      // le date sono stringhe YYYY-MM-DD: basta il prefisso del mese
      query.dataAssegnazione = { $regex: `^${filters.mese}` };
    }

    const assegnazioni = await assegnazioneModel.find(query).populate('corso');

    // raggruppamento per mese di assegnazione e categoria del corso
    const gruppi = new Map<string, StatisticaAcademy>();
    for (const a of assegnazioni) {
      const mese = String(a.dataAssegnazione).substring(0, 7);
      const corso = a.corso as any;
      if (!corso || (filters.categoria && corso.categoria !== filters.categoria)) continue;
      const categoria = corso.categoria as string;
      const key = `${mese}|${categoria}`;
      const gruppo = gruppi.get(key) ?? { mese, categoria, numeroAssegnazioni: 0, numeroCompletamenti: 0, percentualeCompletamento: 0 };
      gruppo.numeroAssegnazioni++;
      if (a.stato === 'Completato') gruppo.numeroCompletamenti++;
      gruppi.set(key, gruppo);
    }

    return [...gruppi.values()]
      .map(g => ({
        ...g,
        percentualeCompletamento: Math.round(g.numeroCompletamenti / g.numeroAssegnazioni * 10000) / 100
      }))
      .sort((a, b) => a.mese.localeCompare(b.mese) || a.categoria.localeCompare(b.categoria));
  }
}

export default new StatisticheService();
