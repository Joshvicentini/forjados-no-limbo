import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { DataTableService } from '../../services/data-table.service';
import { AuthService } from '../../services/auth.service';
import { DialogService } from '../../services/dialog.service';
import { DataTable } from '../../models/data-table.model';

@Component({
  selector: 'app-data-tables-list',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatTableModule
  ],
  template: `
    <div class="tables-container">
      <div class="header">
        <h1>Tabelas de Dados</h1>
      </div>

      <div class="tables-grid">
        @for (table of tables; track table.id) {
          <mat-card class="table-card">
            <mat-card-header>
              <mat-card-title>{{ table.name }}</mat-card-title>
              @if (table.description) {
                <mat-card-subtitle>{{ table.description }}</mat-card-subtitle>
              }
            </mat-card-header>
            <mat-card-content>
              <p>{{ table.columns?.length || 0 }} colunas, {{ table.rows?.length || 0 }} linhas</p>
            </mat-card-content>
            <mat-card-actions>
              @if (authService.isAuthenticated) {
                <button mat-button (click)="router.navigate(['/data-tables', table.id])">Editar</button>
                <button mat-button color="warn" (click)="onDelete(table.id!)">Excluir</button>
              }
            </mat-card-actions>
          </mat-card>
        }
      </div>

      @if (authService.isAuthenticated) {
        <button mat-fab class="fab-add" (click)="router.navigate(['/data-tables/new'])">
          <mat-icon>add</mat-icon>
        </button>
      }
    </div>
  `,
  styles: [`
    .tables-container {
      max-width: 1200px;
      margin: 0 auto;
    }

    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 24px;
    }

    .header h1 {
      font-size: 32px;
      color: #2c1810;
      margin: 0;
      font-weight: 700;
    }

    .tables-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
      gap: 24px;
    }

    .table-card {
      transition: transform 0.3s ease;
    }

    .table-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 8px 16px rgba(0, 0, 0, 0.2);
    }

    .fab-add {
      position: fixed;
      bottom: 32px;
      right: 32px;
      background-color: var(--dnd-accent) !important;
      color: white !important;
      z-index: 1000;
      box-shadow: 0 6px 20px rgba(197, 49, 49, 0.4);
      transition: all 0.3s ease;
    }

    .fab-add:hover {
      background-color: #d63d3d !important;
      transform: scale(1.1);
      box-shadow: 0 8px 24px rgba(197, 49, 49, 0.6);
    }
  `]
})
export class DataTablesListComponent implements OnInit {
  tables: DataTable[] = [];

  constructor(
    private dataTableService: DataTableService,
    public authService: AuthService,
    private dialogService: DialogService,
    public router: Router
  ) {}

  ngOnInit(): void {
    this.dataTableService.getDataTables().subscribe(tables => this.tables = tables);
  }

  async onDelete(id: string): Promise<void> {
    const confirmed = await this.dialogService.confirm('Excluir esta tabela?', 'Excluir Tabela');
    if (confirmed) {
      this.dataTableService.deleteDataTable(id).then(() => {
        this.tables = this.tables.filter(t => t.id !== id);
      });
    }
  }
}
