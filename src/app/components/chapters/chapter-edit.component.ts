import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faBook, faAlignLeft, faImage, faTable, faPlus, faTrash, faEdit, faGripVertical } from '@fortawesome/free-solid-svg-icons';
import { ChapterService } from '../../services/chapter.service';
import { DialogService } from '../../services/dialog.service';
import { Chapter, ContentBlock } from '../../models/chapter.model';

@Component({
  selector: 'app-chapter-edit',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatListModule,
    FontAwesomeModule
  ],
  template: `
    <div class="chapter-edit-container">
      <div class="header">
        <h1>
          <fa-icon [icon]="faBook"></fa-icon>
          {{ isEditMode ? 'Editar Capítulo' : 'Novo Capítulo' }}
        </h1>
      </div>

      <mat-card class="chapter-form">
        <mat-card-content>
          <mat-form-field appearance="outline">
            <mat-label>Título do Capítulo</mat-label>
            <input matInput [(ngModel)]="chapter.title" placeholder="Digite o título do capítulo">
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Descrição</mat-label>
            <textarea matInput [(ngModel)]="chapter.description" rows="3" 
                      placeholder="Breve descrição do capítulo"></textarea>
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Ordem</mat-label>
            <input matInput type="number" [(ngModel)]="chapter.order" placeholder="1">
          </mat-form-field>

          <div class="actions">
            <button mat-raised-button color="primary" (click)="saveChapter()">
              {{ isEditMode ? 'Atualizar' : 'Criar' }} Capítulo
            </button>
            <button mat-button (click)="cancel()">Cancelar</button>
          </div>
        </mat-card-content>
      </mat-card>

      @if (isEditMode && chapter.id) {
        <div class="blocks-section">
          <h2>Blocos de Conteúdo</h2>
          
          @if (sortedBlocks.length === 0) {
            <mat-card class="empty-state">
              <mat-card-content>
                <fa-icon [icon]="faAlignLeft" class="empty-icon"></fa-icon>
                <p>Nenhum bloco adicionado ainda.</p>
                <p class="hint">Use o botão + no canto inferior direito para adicionar blocos.</p>
              </mat-card-content>
            </mat-card>
          } @else {
            <div class="blocks-list">
              @for (block of sortedBlocks; track block.id || $index) {
                <mat-card class="block-card">
                  <mat-card-content>
                    <div class="block-header">
                      <div class="block-info">
                        <fa-icon [icon]="faGripVertical" class="drag-icon"></fa-icon>
                        <fa-icon [icon]="getBlockIcon(block.type)" class="block-type-icon"></fa-icon>
                        <span class="block-type">{{ getBlockTypeName(block.type) }}</span>
                        <span class="block-order">Ordem: {{ block.order }}</span>
                      </div>
                      <div class="block-actions">
                        <button mat-icon-button (click)="editBlock(block)">
                          <fa-icon [icon]="faEdit"></fa-icon>
                        </button>
                        <button mat-icon-button color="warn" (click)="deleteBlock(block)">
                          <fa-icon [icon]="faTrash"></fa-icon>
                        </button>
                      </div>
                    </div>
                    <div class="block-preview">
                      @switch (block.type) {
                        @case ('text') {
                          <div [innerHTML]="block.content | slice:0:100"></div>
                        }
                        @case ('image') {
                          <img [src]="block.imageUrl" [alt]="block.imageCaption || 'Imagem do bloco'">
                          @if (block.imageCaption) {
                            <p class="caption">{{ block.imageCaption }}</p>
                          }
                        }
                        @case ('table') {
                          <p>Tabela com dados personalizados</p>
                        }
                      }
                    </div>
                  </mat-card-content>
                </mat-card>
              }
            </div>
          }
        </div>

        <!-- Radial FAB Menu -->
        <div class="fab-container" [class.fab-open]="fabMenuOpen">
          <button mat-fab class="fab-main" (click)="toggleFabMenu()">
            <mat-icon>{{ fabMenuOpen ? 'close' : 'add' }}</mat-icon>
          </button>
          
          @if (fabMenuOpen) {
            <div class="fab-options">
              <button mat-mini-fab class="fab-option fab-text" (click)="addBlock('text')" 
                      title="Adicionar Bloco de Texto">
                <fa-icon [icon]="faAlignLeft"></fa-icon>
              </button>
              <button mat-mini-fab class="fab-option fab-image" (click)="addBlock('image')" 
                      title="Adicionar Bloco de Imagem">
                <fa-icon [icon]="faImage"></fa-icon>
              </button>
              <button mat-mini-fab class="fab-option fab-table" (click)="addBlock('table')" 
                      title="Adicionar Bloco de Tabela">
                <fa-icon [icon]="faTable"></fa-icon>
              </button>
            </div>
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .chapter-edit-container {
      max-width: 1200px;
      margin: 0 auto;
      padding-bottom: 100px;
    }

    .header {
      margin-bottom: 24px;
    }

    .header h1 {
      font-size: 32px;
      color: var(--dnd-text-primary);
      margin: 0;
      font-weight: 700;
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .chapter-form {
      background-color: var(--dnd-card-bg);
      margin-bottom: 32px;
    }

    mat-form-field {
      width: 100%;
      margin-bottom: 16px;
    }

    .actions {
      display: flex;
      gap: 12px;
      margin-top: 16px;
    }

    .blocks-section h2 {
      font-size: 24px;
      color: var(--dnd-text-primary);
      margin-bottom: 16px;
    }

    .empty-state {
      background-color: var(--dnd-card-bg);
      text-align: center;
      padding: 48px 24px;
    }

    .empty-icon {
      font-size: 48px;
      color: var(--dnd-text-secondary);
      margin-bottom: 16px;
    }

    .hint {
      color: var(--dnd-text-secondary);
      font-size: 14px;
    }

    .blocks-list {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .block-card {
      background-color: var(--dnd-card-bg);
      transition: transform 0.2s ease;
    }

    .block-card:hover {
      transform: translateX(4px);
    }

    .block-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 12px;
      padding-bottom: 12px;
      border-bottom: 1px solid var(--dnd-border);
    }

    .block-info {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .drag-icon {
      color: var(--dnd-text-secondary);
      cursor: move;
    }

    .block-type-icon {
      color: var(--dnd-accent);
      font-size: 20px;
    }

    .block-type {
      font-weight: 600;
      color: var(--dnd-text-primary);
    }

    .block-order {
      color: var(--dnd-text-secondary);
      font-size: 14px;
    }

    .block-actions {
      display: flex;
      gap: 8px;
    }

    .block-preview {
      color: var(--dnd-text-secondary);
    }

    .block-preview img {
      max-width: 200px;
      max-height: 150px;
      border-radius: 4px;
      margin-top: 8px;
    }

    .caption {
      font-style: italic;
      margin-top: 8px;
    }

    /* Radial FAB Menu */
    .fab-container {
      position: fixed;
      bottom: 32px;
      right: 32px;
      z-index: 1000;
    }

    .fab-main {
      background-color: var(--dnd-accent) !important;
      color: white !important;
      box-shadow: 0 6px 20px rgba(197, 49, 49, 0.4);
      transition: all 0.3s ease;
    }

    .fab-main:hover {
      background-color: #d63d3d !important;
      transform: scale(1.1);
      box-shadow: 0 8px 24px rgba(197, 49, 49, 0.6);
    }

    .fab-open .fab-main {
      transform: rotate(45deg);
    }

    .fab-options {
      position: absolute;
      bottom: 70px;
      right: 0;
      display: flex;
      flex-direction: column;
      gap: 12px;
      animation: fadeIn 0.3s ease;
    }

    @keyframes fadeIn {
      from {
        opacity: 0;
        transform: translateY(20px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }

    .fab-option {
      background-color: var(--dnd-surface) !important;
      color: white !important;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
      transition: all 0.2s ease;
    }

    .fab-option:hover {
      transform: scale(1.1);
    }

    .fab-text:hover {
      background-color: #4a90e2 !important;
    }

    .fab-image:hover {
      background-color: #7b68ee !important;
    }

    .fab-table:hover {
      background-color: #50c878 !important;
    }
  `]
})
export class ChapterEditComponent implements OnInit {
  faBook = faBook;
  faAlignLeft = faAlignLeft;
  faImage = faImage;
  faTable = faTable;
  faPlus = faPlus;
  faTrash = faTrash;
  faEdit = faEdit;
  faGripVertical = faGripVertical;

  chapter: Chapter = {
    title: '',
    order: 1,
    description: '',
    contentBlocks: []
  };

  isEditMode = false;
  fabMenuOpen = false;

  get sortedBlocks(): ContentBlock[] {
    return [...this.chapter.contentBlocks].sort((a, b) => a.order - b.order);
  }

  constructor(
    private chapterService: ChapterService,
    private dialogService: DialogService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEditMode = true;
      this.loadChapter(id);
    }
  }

  loadChapter(id: string): void {
    this.chapterService.getChapters().subscribe(chapters => {
      const chapter = chapters.find(c => c.id === id);
      if (chapter) {
        this.chapter = { ...chapter };
      }
    });
  }

  async saveChapter(): Promise<void> {
    if (!this.chapter.title) {
      await this.dialogService.alert('Por favor, preencha o título do capítulo');
      return;
    }

    try {
      if (this.isEditMode && this.chapter.id) {
        await this.chapterService.updateChapter(this.chapter.id, this.chapter);
        await this.dialogService.alert('Capítulo atualizado com sucesso!', 'Sucesso');
      } else {
        const id = await this.chapterService.addChapter(this.chapter);
        await this.dialogService.alert('Capítulo criado com sucesso!', 'Sucesso');
        this.router.navigate(['/chapters', id]);
      }
    } catch (error) {
      console.error('Erro ao salvar capítulo:', error);
      await this.dialogService.alert('Erro ao salvar capítulo', 'Erro');
    }
  }

  cancel(): void {
    this.router.navigate(['/chapters']);
  }

  toggleFabMenu(): void {
    this.fabMenuOpen = !this.fabMenuOpen;
  }

  addBlock(type: 'text' | 'image' | 'table'): void {
    this.fabMenuOpen = false;
    const nextOrder = this.chapter.contentBlocks.length > 0
      ? Math.max(...this.chapter.contentBlocks.map(b => b.order)) + 1
      : 1;
    
    const routePath = type === 'text' 
      ? ['/chapters', this.chapter.id, 'blocks', 'new']
      : ['/chapters', this.chapter.id, 'blocks', 'new', type];
    
    this.router.navigate(routePath, {
      queryParams: { type, order: nextOrder }
    });
  }

  editBlock(block: ContentBlock): void {
    const blockIndex = this.chapter.contentBlocks.findIndex(b => b.id === block.id || 
      (b.order === block.order && b.type === block.type));
    
    const routePath = block.type === 'text'
      ? ['/chapters', this.chapter.id, 'blocks', blockIndex]
      : ['/chapters', this.chapter.id, 'blocks', blockIndex, block.type];
    
    this.router.navigate(routePath, {
      queryParams: { type: block.type }
    });
  }

  async deleteBlock(block: ContentBlock): Promise<void> {
    const confirmed = await this.dialogService.confirm(
      'Tem certeza que deseja excluir este bloco?',
      'Excluir Bloco'
    );
    
    if (!confirmed) {
      return;
    }

    this.chapter.contentBlocks = this.chapter.contentBlocks.filter(b => 
      b.id !== block.id && !(b.order === block.order && b.type === block.type)
    );

    if (this.chapter.id) {
      await this.chapterService.updateChapter(this.chapter.id, {
        contentBlocks: this.chapter.contentBlocks
      });
    }
  }

  getBlockIcon(type: string) {
    switch (type) {
      case 'text': return faAlignLeft;
      case 'image': return faImage;
      case 'table': return faTable;
      default: return faAlignLeft;
    }
  }

  getBlockTypeName(type: string): string {
    switch (type) {
      case 'text': return 'Texto';
      case 'image': return 'Imagem';
      case 'table': return 'Tabela';
      default: return type;
    }
  }
}
