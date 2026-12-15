export type Role = 'dipendente' | 'referente';

export type User = {
    id: string,
    firstName: string,
    lastName: string,
    fullName: string,
    picture: string
    role: Role
}
