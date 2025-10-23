import { Component, OnInit } from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { firstValueFrom } from 'rxjs';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faSave, faArrowLeft, faTable, faPlus, faTrash } from '@fortawesome/free-solid-svg-icons';

import { DataTable, TableColumn, TableRow } from '../../models/data-table.model';
import { DataTableService } from '../../services/data-table.service';
import { DialogService } from '../../services/dialog.service';

@Component({
  selector: 'app-data-table-edit',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatTableModule,
    MatCheckboxModule,
    FontAwesomeModule
  ],
  template: `
    <div class="data-table-edit-container">
      <div class="header">
        <button mat-icon-button (click)="goBack()" class="back-button">
          <fa-icon [icon]="faArrowLeft"></fa-icon>
        </button>
        <h1>
          <fa-icon [icon]="faTable" class="title-icon"></fa-icon>
          {{ isNewTable ? 'Nova Tabela' : 'Editar Tabela' }}
        </h1>
      </div>

      <mat-card class="edit-card">
        <mat-card-content>
          <div class="form-section">
            <h2>Informações Básicas</h2>
            
            <mat-form-field appearance="outline">
              <mat-label>Nome da Tabela</mat-label>
              <input matInput [(ngModel)]="table.name" required>
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>Descrição</mat-label>
              <textarea matInput [(ngModel)]="table.description" rows="2"></textarea>
            </mat-form-field>
          </div>

          <div class="form-section">
            <div class="section-header">
              <h2>Colunas</h2>
              <button mat-raised-button color="primary" (click)="addColumn()">
                <fa-icon [icon]="faPlus"></fa-icon>
                Adicionar Coluna
              </button>
            </div>

            <div class="columns-list" *ngIf="table.columns.length > 0">
              <mat-card class="column-card" *ngFor="let column of table.columns; let i = index">
                <div class="column-fields">
                  <mat-form-field appearance="outline">
                    <mat-label>Chave (ID)</mat-label>
                    <input matInput [(ngModel)]="column.key" required>
                  </mat-form-field>

                  <mat-form-field appearance="outline">
                    <mat-label>Nome da Coluna</mat-label>
                    <input matInput [(ngModel)]="column.label" required>
                  </mat-form-field>

                  <mat-form-field appearance="outline">
                    <mat-label>Tipo</mat-label>
                    <mat-select [(ngModel)]="column.type" required>
                      <mat-option value="text">Texto</mat-option>
                      <mat-option value="number">Número</mat-option>
                      <mat-option value="image">Imagem URL</mat-option>
                    </mat-select>
                  </mat-form-field>

                  <div class="checkbox-field">
                    <mat-checkbox [(ngModel)]="column.sortable">
                      Ordenável
                    </mat-checkbox>
                  </div>

                  <button mat-icon-button color="warn" (click)="removeColumn(i)">
                    <fa-icon [icon]="faTrash"></fa-icon>
                  </button>
                </div>
              </mat-card>
            </div>
          </div>

          <div class="form-section">
            <div class="section-header">
              <h2>Linhas de Dados</h2>
              <button mat-raised-button color="primary" (click)="addRow()">
                <fa-icon [icon]="faPlus"></fa-icon>
                Adicionar Linha
              </button>
            </div>

            <div class="table-preview" *ngIf="table.columns.length > 0 && table.rows.length > 0">
              <table mat-table [dataSource]="table.rows" class="data-table">
                <ng-container *ngFor="let column of table.columns" [matColumnDef]="column.key">
                  <th mat-header-cell *matHeaderCellDef>{{ column.label }}</th>
                  <td mat-cell *matCellDef="let row; let i = index">
                    <mat-form-field appearance="outline" *ngIf="column.type !== 'image'">
                      <input matInput 
                             [(ngModel)]="row[column.key]" 
                             [type]="column.type === 'number' ? 'number' : 'text'">
                    </mat-form-field>
                    <div *ngIf="column.type === 'image'" class="image-cell">
                      <mat-form-field appearance="outline">
                        <input matInput [(ngModel)]="row[column.key]" placeholder="URL da imagem">
                      </mat-form-field>
                      <img *ngIf="row[column.key]" [src]="row[column.key]" class="preview-img">
                    </div>
                  </td>
                </ng-container>

                <ng-container matColumnDef="actions">
                  <th mat-header-cell *matHeaderCellDef>Ações</th>
                  <td mat-cell *matCellDef="let row; let i = index">
                    <button mat-icon-button color="warn" (click)="removeRow(i)">
                      <fa-icon [icon]="faTrash"></fa-icon>
                    </button>
                  </td>
                </ng-container>

                <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
                <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
              </table>
            </div>

            <div class="empty-state" *ngIf="table.columns.length === 0">
              <p>Adicione colunas primeiro para criar as linhas de dados</p>
            </div>
          </div>

          <div class="actions">
            <button mat-raised-button (click)="goBack()">
              Cancelar
            </button>
            <button mat-raised-button color="accent" (click)="save()">
              <fa-icon [icon]="faSave"></fa-icon>
              Salvar
            </button>
          </div>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .data-table-edit-container {
      padding: 20px;
      max-width: 1400px;
      margin: 0 auto;
    }

    .header {
      display: flex;
      align-items: center;
      gap: 16px;
      margin-bottom: 24px;
    }

    .back-button {
      color: var(--dnd-text-primary);
    }

    h1 {
      margin: 0;
      color: var(--dnd-text-primary);
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .title-icon {
      color: var(--dnd-accent);
    }

    .edit-card {
      background-color: var(--dnd-card-bg);
      color: var(--dnd-text-primary);
    }

    .form-section {
      margin-bottom: 32px;
    }

    .section-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 16px;
    }

    .form-section h2 {
      color: var(--dnd-gold);
      margin: 0;
      font-size: 1.3em;
    }

    mat-form-field {
      width: 100%;
    }

    .columns-list {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .column-card {
      background-color: var(--dnd-surface);
      padding: 16px;
    }

    .column-fields {
      display: grid;
      grid-template-columns: 1fr 2fr 1fr auto auto;
      gap: 16px;
      align-items: center;
    }

    .checkbox-field {
      display: flex;
      align-items: center;
    }

    .table-preview {
      overflow-x: auto;
      margin-top: 16px;
    }

    .data-table {
      width: 100%;
      background-color: var(--dnd-surface);
    }

    .data-table th {
      background-color: var(--dnd-card-bg);
      color: var(--dnd-gold);
      font-weight: bold;
    }

    .data-table td mat-form-field {
      width: 100%;
    }

    .image-cell {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .preview-img {
      max-width: 100px;
      max-height: 60px;
      object-fit: cover;
      border-radius: 4px;
    }

    .empty-state {
      text-align: center;
      padding: 40px;
      color: var(--dnd-text-secondary);
    }

    .actions {
      display: flex;
      gap: 16px;
      justify-content: flex-end;
      margin-top: 32px;
    }

    .actions button:first-child {
      background-color: var(--dnd-surface) !important;
      color: var(--dnd-text-primary) !important;
    }

    .actions button:first-child:hover {
      background-color: var(--dnd-border) !important;
    }

    .actions button:last-child {
      background-color: var(--dnd-accent) !important;
      color: white !important;
    }

    .actions button:last-child:hover {
      background-color: var(--dnd-accent-hover) !important;
    }

    @media (max-width: 1024px) {
      .column-fields {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class DataTableEditComponent implements OnInit {
  faSave = faSave;
  faArrowLeft = faArrowLeft;
  faTable = faTable;
  faPlus = faPlus;
  faTrash = faTrash;

  table: DataTable = {
    name: '',
    columns: [],
    rows: []
  };
  
  isNewTable = true;

  get displayedColumns(): string[] {
    return [...this.table.columns.map(c => c.key), 'actions'];
  }

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private location: Location,
    private dataTableService: DataTableService,
    private dialogService: DialogService
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id && id !== 'new') {
      this.isNewTable = false;
      this.loadTable(id);
    }
  }

  async loadTable(id: string): Promise<void> {
    try {
      const table = await firstValueFrom(this.dataTableService.getDataTable(id));
      if (table) {
        this.table = table;
        if (!this.table.columns) this.table.columns = [];
        if (!this.table.rows) this.table.rows = [];
      }
    } catch (error) {
      console.error('Erro ao carregar tabela:', error);
      await this.dialogService.alert('Erro ao carregar tabela');
      this.goBack();
    }
  }

  addColumn(): void {
    this.table.columns.push({
      key: `col${this.table.columns.length + 1}`,
      label: `Coluna ${this.table.columns.length + 1}`,
      type: 'text',
      sortable: false
    });
  }

  removeColumn(index: number): void {
    const columnKey = this.table.columns[index].key;
    this.table.columns.splice(index, 1);
    this.table.rows.forEach(row => {
      delete row[columnKey];
    });
  }

  addRow(): void {
    if (this.table.columns.length === 0) {
      this.dialogService.alert('Adicione colunas antes de adicionar linhas');
      return;
    }

    const newRow: TableRow = {};
    this.table.columns.forEach(col => {
      newRow[col.key] = '';
    });
    this.table.rows.push(newRow);
  }

  removeRow(index: number): void {
    this.table.rows.splice(index, 1);
  }

  async save(): Promise<void> {
    if (!this.table.name) {
      await this.dialogService.alert('Por favor, preencha o nome da tabela');
      return;
    }

    if (this.table.columns.length === 0) {
      await this.dialogService.alert('Adicione pelo menos uma coluna');
      return;
    }

    const hasEmptyColumnKey = this.table.columns.some(col => !col.key || !col.label);
    if (hasEmptyColumnKey) {
      await this.dialogService.alert('Todas as colunas devem ter chave e nome preenchidos');
      return;
    }

    try {
      if (this.isNewTable) {
        await this.dataTableService.addDataTable(this.table);
      } else {
        await this.dataTableService.updateDataTable(this.table.id!, this.table);
      }
      this.router.navigate(['/data-tables']);
    } catch (error) {
      console.error('Erro ao salvar tabela:', error);
      await this.dialogService.alert('Erro ao salvar tabela');
    }
  }

  goBack(): void {
    this.location.back();
  }
}
