import { IsMongoId, IsOptional, IsString, Matches } from "class-validator";

export class statisticheFilterDto {
    @IsOptional()
    @Matches(/^\d{4}-(0[1-9]|1[0-2])$/, { message: 'il mese deve essere nel formato YYYY-MM' })
    mese: string;

    @IsOptional()
    @IsString()
    categoria: string;

    @IsOptional()
    @IsMongoId({ message: 'dipendente non valido' })
    dipendenteId: string;
}
