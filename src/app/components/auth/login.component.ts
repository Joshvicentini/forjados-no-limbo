import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faEnvelope, faLock, faEye, faEyeSlash, faDiceD20 } from '@fortawesome/free-solid-svg-icons';
import { AuthService } from '../../services/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    FontAwesomeModule
  ],
  template: `
    <div class="login-container">
      <mat-card class="login-card">
        <div class="login-header">
          <fa-icon [icon]="faDiceD20" class="login-logo"></fa-icon>
          <h1 class="login-title">Login do Administrador</h1>
          <p class="login-subtitle">Perdidos no Limbo</p>
        </div>
        <mat-card-content>
          <form (ngSubmit)="onLogin()" #loginForm="ngForm">
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Email</mat-label>
              <fa-icon [icon]="faEnvelope" matPrefix class="input-icon"></fa-icon>
              <input matInput type="email" [(ngModel)]="email" name="email" required>
            </mat-form-field>
            
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Senha</mat-label>
              <fa-icon [icon]="faLock" matPrefix class="input-icon"></fa-icon>
              <input matInput [type]="hidePassword ? 'password' : 'text'" 
                     [(ngModel)]="password" name="password" required>
              <button mat-icon-button matSuffix type="button" 
                      (click)="hidePassword = !hidePassword" class="toggle-password">
                <fa-icon [icon]="hidePassword ? faEyeSlash : faEye"></fa-icon>
              </button>
            </mat-form-field>

            @if (errorMessage) {
              <div class="error-message">{{ errorMessage }}</div>
            }

            <button mat-raised-button type="submit" 
                    [disabled]="!loginForm.form.valid || loading"
                    class="full-width login-button">
              {{ loading ? 'Entrando...' : 'Entrar' }}
            </button>
          </form>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .login-container {
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 100vh;
      background-color: var(--dnd-dark-bg);
      padding: 20px;
    }

    .login-card {
      max-width: 450px;
      width: 100%;
      background-color: var(--dnd-card-bg);
      border: 1px solid var(--dnd-border);
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.5);
      border-radius: 12px;
      overflow: hidden;
    }

    .login-header {
      text-align: center;
      padding: 48px 24px 32px;
      background: var(--dnd-surface);
      border-bottom: 1px solid var(--dnd-border);
      position: relative;
    }

    .login-header::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 4px;
      background: linear-gradient(90deg, var(--dnd-accent), var(--dnd-gold), var(--dnd-accent));
    }

    .login-logo {
      font-size: 64px;
      color: var(--dnd-accent);
      margin-bottom: 24px;
      opacity: 0.9;
    }

    .login-title {
      font-size: 28px;
      font-weight: 700;
      color: white;
      margin: 0 0 8px 0;
    }

    .login-subtitle {
      font-size: 16px;
      color: var(--dnd-text-secondary);
      margin: 0;
    }

    mat-card-content {
      padding: 32px 24px !important;
    }

    .full-width {
      width: 100%;
      margin-bottom: 20px;
    }

    ::ng-deep .login-card .mat-mdc-form-field {
      width: 100%;
    }

    ::ng-deep .login-card .mat-mdc-text-field-wrapper {
      background-color: var(--dnd-surface);
    }

    ::ng-deep .login-card .mat-mdc-form-field-focus-overlay {
      background-color: transparent;
    }

    ::ng-deep .login-card .mdc-text-field--outlined .mdc-notched-outline .mdc-notched-outline__leading,
    ::ng-deep .login-card .mdc-text-field--outlined .mdc-notched-outline .mdc-notched-outline__notch,
    ::ng-deep .login-card .mdc-text-field--outlined .mdc-notched-outline .mdc-notched-outline__trailing {
      border-color: var(--dnd-border) !important;
    }

    ::ng-deep .login-card .mat-mdc-form-field.mat-focused .mdc-notched-outline .mdc-notched-outline__leading,
    ::ng-deep .login-card .mat-mdc-form-field.mat-focused .mdc-notched-outline .mdc-notched-outline__notch,
    ::ng-deep .login-card .mat-mdc-form-field.mat-focused .mdc-notched-outline .mdc-notched-outline__trailing {
      border-color: var(--dnd-accent) !important;
      border-width: 2px !important;
    }

    ::ng-deep .login-card .mat-mdc-form-field-label,
    ::ng-deep .login-card .mat-mdc-floating-label {
      color: white !important;
    }

    ::ng-deep .login-card .mat-mdc-input-element {
      color: white !important;
      caret-color: var(--dnd-accent);
    }

    ::ng-deep .login-card .mat-mdc-input-element::placeholder {
      color: var(--dnd-text-secondary);
    }

    .input-icon {
      color: white !important;
      margin-right: 12px;
    }

    .toggle-password {
      color: white !important;
    }

    .toggle-password fa-icon {
      color: white !important;
    }

    .login-button {
      margin-top: 8px;
      height: 48px;
      background-color: var(--dnd-accent) !important;
      color: white !important;
      font-weight: 600;
      font-size: 16px;
      border-radius: 6px;
      transition: all 0.3s ease;
    }

    .login-button:hover:not(:disabled) {
      background-color: #d63d3d !important;
      transform: translateY(-2px);
      box-shadow: 0 6px 20px rgba(197, 49, 49, 0.4);
    }

    .login-button:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    .error-message {
      color: #ff6b6b;
      margin-bottom: 16px;
      padding: 12px;
      background-color: rgba(255, 107, 107, 0.1);
      border: 1px solid rgba(255, 107, 107, 0.3);
      border-radius: 6px;
      font-size: 14px;
    }
  `]
})
export class LoginComponent {
  email = '';
  password = '';
  hidePassword = true;
  loading = false;
  errorMessage = '';

  // Font Awesome icons
  faEnvelope = faEnvelope;
  faLock = faLock;
  faEye = faEye;
  faEyeSlash = faEyeSlash;
  faDiceD20 = faDiceD20;

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  async onLogin(): Promise<void> {
    this.loading = true;
    this.errorMessage = '';

    try {
      await this.authService.login(this.email, this.password);
      this.router.navigate(['/']);
    } catch (error: any) {
      this.errorMessage = error?.message || 'Falha no login. Verifique suas credenciais.';
    } finally {
      this.loading = false;
    }
  }
}
