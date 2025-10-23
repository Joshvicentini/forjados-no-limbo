import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faTable, faPlus, faTrash } from '@fortawesome/free-solid-svg-icons';
import { firstValueFrom } from 'rxjs';
import { ChapterService } from '../../../services/chapter.service';
import { DialogService } from '../../../services/dialog.service';
import { Chapter, ContentBlock } from '../../../models/chapter.model';

interface TableData {
  headers: string[];
  rows: string[][];
}

@Component({
  selector: 'app-table-block-edit',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    FontAwesomeModule
  ],
  template: `
    <div class="block-edit-container">
      <div class="header">
        <h1>
          <fa-icon [icon]="faTable"></fa-icon>
          {{ isEditMode ? 'Editar' : 'Nova' }} Tabela
        </h1>
      </div>

      <mat-card>
        <mat-card-content>
          <mat-form-field appearance="outline">
            <mat-label>Ordem do Bloco</mat-label>
            <input matInput type="number" [(ngModel)]="block.order" placeholder="1">
          </mat-form-field>

          <div class="table-builder">
            <div class="table-controls">
              <button mat-raised-button (click)="addColumn()">
                <mat-icon>add</mat-icon>
                Adicionar Coluna
              </button>
              <button mat-raised-button (click)="addRow()">
                <mat-icon>add</mat-icon>
                Adicionar Linha
              </button>
            </div>

            @if (tableData.headers.length > 0) {
              <div class="table-preview">
                <table>
                  <thead>
                    <tr>
                      @for (header of tableData.headers; track $index) {
                        <th>
                          <input [(ngModel)]="tableData.headers[$index]" 
                                 placeholder="Cabeçalho {{ $index + 1 }}">
                          <button mat-icon-button color="warn" 
                                  (click)="removeColumn($index)"
                                  title="Remover coluna">
                            <fa-icon [icon]="faTrash"></fa-icon>
                          </button>
                        </th>
                      }
                    </tr>
                  </thead>
                  <tbody>
                    @for (row of tableData.rows; track $index) {
                      <tr>
                        @for (cell of row; track cellIndex; let cellIndex = $index) {
                          <td>
                            <input [(ngModel)]="tableData.rows[$index][cellIndex]" 
                                   placeholder="Célula">
                          </td>
                        }
                        <td class="row-actions">
                          <button mat-icon-button color="warn" 
                                  (click)="removeRow($index)"
                                  title="Remover linha">
                            <fa-icon [icon]="faTrash"></fa-icon>
                          </button>
                        </td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>
            } @else {
              <div class="empty-state">
                <p>Clique em "Adicionar Coluna" para começar a criar a tabela</p>
              </div>
            }
          </div>

          <div class="actions">
            <button mat-raised-button color="primary" (click)="save()">
              Salvar
            </button>
            <button mat-button (click)="cancel()">Cancelar</button>
          </div>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .block-edit-container {
      max-width: 1100px;
      margin: 0 auto;
    }

    .header {
      margin-bottom: 24px;
    }

    .header h1 {
      font-size: 28px;
      color: var(--dnd-text-primary);
      margin: 0;
      font-weight: 700;
      display: flex;
      align-items: center;
      gap: 12px;
    }

    mat-card {
      background-color: var(--dnd-card-bg);
    }

    mat-form-field {
      width: 100%;
      margin-bottom: 16px;
    }

    .table-controls {
      display: flex;
      gap: 12px;
      margin-bottom: 24px;
    }

    .table-preview {
      overflow-x: auto;
      margin-bottom: 24px;
    }

    table {
      width: 100%;
      border-collapse: collapse;
      background-color: var(--dnd-surface);
      border-radius: 4px;
    }

    th, td {
      padding: 8px;
      border: 1px solid var(--dnd-border);
    }

    th {
      background-color: var(--dnd-dark-bg);
      color: var(--dnd-text-primary);
      font-weight: 600;
      position: relative;
    }

    th input {
      width: calc(100% - 40px);
      background-color: var(--dnd-surface);
      color: var(--dnd-text-primary);
      border: 1px solid var(--dnd-border);
      border-radius: 4px;
      padding: 6px 8px;
      margin-right: 8px;
    }

    td input {
      width: 100%;
      background-color: transparent;
      color: var(--dnd-text-primary);
      border: 1px solid transparent;
      border-radius: 4px;
      padding: 6px 8px;
    }

    td input:focus {
      border-color: var(--dnd-accent);
      outline: none;
    }

    .row-actions {
      width: 50px;
      text-align: center;
      border-left: 2px solid var(--dnd-border);
    }

    .empty-state {
      text-align: center;
      padding: 48px 24px;
      color: var(--dnd-text-secondary);
    }

    .actions {
      display: flex;
      gap: 12px;
      margin-top: 16px;
    }
  `]
})
export class TableBlockEditComponent implements OnInit {
  faTable = faTable;
  faPlus = faPlus;
  faTrash = faTrash;

  block: ContentBlock = {
    type: 'table',
    content: '',
    order: 1,
    tableData: null
  };

  tableData: TableData = {
    headers: [],
    rows: []
  };

  chapterId = '';
  blockIndex: number | null = null;
  isEditMode = false;

  constructor(
    private chapterService: ChapterService,
    private dialogService: DialogService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.chapterId = this.route.snapshot.paramMap.get('chapterId') || '';
    const blockIndexParam = this.route.snapshot.paramMap.get('blockIndex');
    const orderParam = this.route.snapshot.queryParamMap.get('order');

    if (blockIndexParam && blockIndexParam !== 'new') {
      this.blockIndex = parseInt(blockIndexParam);
      this.isEditMode = true;
      this.loadBlock();
    } else if (orderParam) {
      this.block.order = parseInt(orderParam);
    }
  }

  loadBlock(): void {
    this.chapterService.getChapters().subscribe(chapters => {
      const chapter = chapters.find(c => c.id === this.chapterId);
      if (chapter && this.blockIndex !== null && chapter.contentBlocks[this.blockIndex]) {
        this.block = { ...chapter.contentBlocks[this.blockIndex] };
        if (this.block.tableData) {
          this.tableData = this.block.tableData;
        }
      }
    });
  }

  addColumn(): void {
    this.tableData.headers.push('');
    this.tableData.rows.forEach(row => row.push(''));
  }

  async addRow(): Promise<void> {
    if (this.tableData.headers.length === 0) {
      await this.dialogService.alert('Adicione pelo menos uma coluna antes de adicionar linhas');
      return;
    }
    this.tableData.rows.push(new Array(this.tableData.headers.length).fill(''));
  }

  async removeColumn(index: number): Promise<void> {
    const confirmed = await this.dialogService.confirm('Remover esta coluna?', 'Confirmar Exclusão');
    if (confirmed) {
      this.tableData.headers.splice(index, 1);
      this.tableData.rows.forEach(row => row.splice(index, 1));
    }
  }

  async removeRow(index: number): Promise<void> {
    const confirmed = await this.dialogService.confirm('Remover esta linha?', 'Confirmar Exclusão');
    if (confirmed) {
      this.tableData.rows.splice(index, 1);
    }
  }

  async save(): Promise<void> {
    if (this.tableData.headers.length === 0) {
      await this.dialogService.alert('Por favor, adicione pelo menos uma coluna à tabela');
      return;
    }

    try {
      this.block.tableData = this.tableData;
      this.block.content = JSON.stringify(this.tableData);

      const chapters = await firstValueFrom(this.chapterService.getChapters());
      const chapter = chapters?.find(c => c.id === this.chapterId);

      if (!chapter) {
        await this.dialogService.alert('Capítulo não encontrado', 'Erro');
        return;
      }

      if (this.isEditMode && this.blockIndex !== null) {
        chapter.contentBlocks[this.blockIndex] = this.block;
      } else {
        chapter.contentBlocks.push(this.block);
      }

      await this.chapterService.updateChapter(this.chapterId, {
        contentBlocks: chapter.contentBlocks
      });

      await this.dialogService.alert('Tabela salva com sucesso!', 'Sucesso');
      this.router.navigate(['/chapters', this.chapterId]);
    } catch (error) {
      console.error('Erro ao salvar tabela:', error);
      await this.dialogService.alert('Erro ao salvar tabela', 'Erro');
    }
  }

  cancel(): void {
    this.router.navigate(['/chapters', this.chapterId]);
  }
}
