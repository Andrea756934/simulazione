import { IsIn, IsISO8601, IsMongoId, IsOptional, IsString } from "class-validator";
import { STATI, Stato } from "./assegnazione.entity";

export class assegnazioneDto {
    @IsMongoId()
    corsoId: string;

    @IsMongoId()
    dipendenteId: string;

    @IsOptional()
    dataAssegnazione: string;

    dataScadenza: string;
}

export class assegnazioneUpdateDto {
    @IsOptional()
    dataScadenza: string;

    @IsOptional()
    @IsIn(STATI as unknown as string[])
    stato: Stato;

    @IsOptional()
    dataCompletamento: string;
}

export class assegnazioneFilterDto {
    @IsOptional()
    @IsIn(STATI as unknown as string[])
    stato: Stato;

    @IsOptional()
    @IsString()
    categoria: string;

    @IsOptional()
    @IsMongoId()
    corsoId: string;

    @IsOptional()
    @IsMongoId()
    dipendenteId: string;

    @IsOptional()
    scadenzaDa: string;

    @IsOptional()
    scadenzaA: string;
}
