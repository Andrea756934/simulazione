import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NavbarComponent } from './components/nav-bar/nav-bar.component';
import { AuthService } from './services/auth.service';
import { NotifyService } from './services/notify.service';

@Component({
    selector: 'app-root',
    templateUrl: './app.html',
    styleUrl: './app.css',
    imports: [RouterOutlet, NavbarComponent]
})

export class App {
    protected authSrv = inject(AuthService);
    protected notifySrv = inject(NotifyService);
}
