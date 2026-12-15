import { IsEnum } from "class-validator";
import { Role } from "./user.entity";

export class listUsersDto {
    @IsEnum(
        ['dipendente', 'referente'],
        {
            message: 'type deve essere dipendente o referente'
        }
    )
    role: Role;
}