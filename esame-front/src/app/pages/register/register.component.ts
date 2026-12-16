import { Component, DestroyRef, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { Router, RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { catchError, throwError } from 'rxjs';
import { Role } from '../../entities';
import { errorMessage as getErrorMessage } from '../../utils/http-error';

@Component({
  selector: 'app-register',
  imports: [
    ReactiveFormsModule,
    RouterLink
  ],
  templateUrl: './register.component.html',
  styleUrl: './register.component.css',
})
export class RegisterComponent {
  protected fb = inject(FormBuilder);
  protected authSrv = inject(AuthService);
  private destroyRef = inject(DestroyRef);
  private router = inject(Router);

  registerForm = this.fb.group({
    firstName: ['', { validators: [Validators.required] }],
    lastName: ['', { validators: [Validators.required] }],
    role: ['', { validators: [Validators.required] }],
    picture: ['', { validators: [Validators.required, Validators.pattern(/^https?:\/\/.+/)] }],
    username: ['', { validators: [Validators.required, Validators.email] }],
    password: ['', { validators: [Validators.required, Validators.pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/)] }]
  });

  errorMessage = signal<string | null>(null);

  ngOnInit() {
    this.registerForm.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.errorMessage.set(null))
  }

  register() {
    if (this.registerForm.valid) {
      const { firstName, lastName, role, picture, username, password } = this.registerForm.value;
      this.authSrv.register(
        firstName!.trim(),
        lastName!.trim(),
        role as Role,
        picture!.trim(),
        username!.trim(),
        password!
      )
        .pipe(
          catchError(response => {
            this.errorMessage.set(getErrorMessage(response) || `Errore server (${response.status})`);
            return throwError(() => response);
          })
        )
        .subscribe(() => {
          this.router.navigate(['/login']);
        });
    } else {
      const campiNonValidi = Object.entries(this.registerForm.controls)
        .filter(([, control]) => control.invalid)
        .map(([name]) => name)
        .join(', ');
      console.log('Valori form:', this.registerForm.value, 'Invalidi:', campiNonValidi);
      this.errorMessage.set(`Campi non validi o non rilevati: ${campiNonValidi}`);
    }
  }
}
