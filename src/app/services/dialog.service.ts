import { Injectable } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { ConfirmDialogComponent } from '../components/shared/confirm-dialog.component';
import { AlertDialogComponent } from '../components/shared/alert-dialog.component';
import { firstValueFrom } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class DialogService {
  constructor(private dialog: MatDialog) {}

  async confirm(message: string, title: string = 'Confirmação'): Promise<boolean> {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '400px',
      data: { message, title }
    });

    const result = await firstValueFrom(dialogRef.afterClosed());
    return result === true;
  }

  async alert(message: string, title: string = 'Aviso'): Promise<void> {
    const dialogRef = this.dialog.open(AlertDialogComponent, {
      width: '400px',
      data: { message, title }
    });

    await firstValueFrom(dialogRef.afterClosed());
  }
}
