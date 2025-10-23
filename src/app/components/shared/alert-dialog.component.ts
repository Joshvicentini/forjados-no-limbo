import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faInfoCircle, faCheckCircle, faExclamationCircle } from '@fortawesome/free-solid-svg-icons';

@Component({
  selector: 'app-alert-dialog',
  standalone: true,
  imports: [MatDialogModule, MatButtonModule, FontAwesomeModule],
  template: `
    <h2 mat-dialog-title>
      <fa-icon [icon]="getIcon()" [class]="getIconClass()"></fa-icon>
      {{ data.title }}
    </h2>
    <mat-dialog-content>
      <p>{{ data.message }}</p>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-raised-button color="primary" (click)="onClose()">OK</button>
    </mat-dialog-actions>
  `,
  styles: [`
    .info-icon {
      color: #1890ff;
      margin-right: 8px;
    }

    .success-icon {
      color: var(--dnd-success);
      margin-right: 8px;
    }

    .error-icon {
      color: var(--dnd-accent);
      margin-right: 8px;
    }

    h2 {
      display: flex;
      align-items: center;
      color: var(--dnd-text-primary) !important;
    }

    mat-dialog-content {
      color: var(--dnd-text-primary);
      padding: 20px 0;
    }

    mat-dialog-content p {
      margin: 0;
      line-height: 1.5;
    }

    mat-dialog-actions {
      padding: 16px 0 0 0;
    }
  `]
})
export class AlertDialogComponent {
  faInfoCircle = faInfoCircle;
  faCheckCircle = faCheckCircle;
  faExclamationCircle = faExclamationCircle;

  constructor(
    public dialogRef: MatDialogRef<AlertDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { message: string; title: string; type?: 'info' | 'success' | 'error' }
  ) {}

  getIcon() {
    switch (this.data.type) {
      case 'success':
        return this.faCheckCircle;
      case 'error':
        return this.faExclamationCircle;
      default:
        return this.faInfoCircle;
    }
  }

  getIconClass(): string {
    switch (this.data.type) {
      case 'success':
        return 'success-icon';
      case 'error':
        return 'error-icon';
      default:
        return 'info-icon';
    }
  }

  onClose(): void {
    this.dialogRef.close();
  }
}
