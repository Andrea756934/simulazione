import { Routes } from '@angular/router';
import { LoginComponent } from './pages/login/login.component';
import { RegisterComponent } from './pages/register/register.component';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { CorsiComponent } from './pages/corsi/corsi.component';
import { AssegnazioniComponent } from './pages/assegnazioni/assegnazioni.component';
import { DettaglioComponent } from './pages/dettaglio/dettaglio.component';
import { MieiCorsiComponent } from './pages/miei-corsi/miei-corsi.component';
import { StatisticheComponent } from './pages/statistiche/statistiche.component';
import { authGuard } from './utils/auth.guard';
import { guestGuard } from './utils/guest.guard';
import { roleGuard } from './utils/role.guard';

export const routes: Routes = [
    {
        path: 'login',
        component: LoginComponent,
        canActivate: [guestGuard]
    },
    {
        path: 'register',
        component: RegisterComponent
    },
    {
        path: 'dashboard',
        component: DashboardComponent,
        canActivate: [authGuard]
    },
    {
        path: 'miei-corsi',
        component: MieiCorsiComponent,
        canActivate: [roleGuard('dipendente')]
    },
    {
        path: 'assegnazioni/:id',
        component: DettaglioComponent,
        canActivate: [authGuard]
    },
    {
        path: 'corsi',
        component: CorsiComponent,
        canActivate: [roleGuard('referente')]
    },
    {
        path: 'assegnazioni',
        component: AssegnazioniComponent,
        canActivate: [roleGuard('referente')]
    },
    {
        path: 'statistiche',
        component: StatisticheComponent,
        canActivate: [roleGuard('referente')]
    },
    {
        path: '',
        redirectTo: '/dashboard',
        pathMatch: 'full'
    },
    {
        path: '**',
        redirectTo: '/dashboard'
    }
];
