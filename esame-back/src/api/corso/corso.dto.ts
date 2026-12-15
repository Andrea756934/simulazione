import { IsBoolean, IsBooleanString, IsNotEmpty, IsNumber, IsOptional, IsString, Min } from "class-validator";

export class corsoDto {
    @IsString()
    @IsNotEmpty({ message: 'un corso deve avere un titolo' })
    titolo: string;

    @IsOptional()
    @IsString()
    descrizione: string;

    @IsString()
    @IsNotEmpty({ message: 'un corso deve avere una categoria' })
    categoria: string;

    @IsNumber()
    @Min(0.01, { message: 'la durata prevista deve essere maggiore di zero' })
    durataOre: number;

    @IsOptional()
    @IsBoolean()
    obbligatorio: boolean;

    @IsOptional()
    @IsBoolean()
    attivo: boolean;
}

export class corsoFilterDto {
    @IsOptional()
    @IsString()
    categoria: string;

    @IsOptional()
    @IsBooleanString()
    attivo: string;
}
