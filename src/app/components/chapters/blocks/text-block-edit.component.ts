import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faAlignLeft } from '@fortawesome/free-solid-svg-icons';
import { QuillModule } from 'ngx-quill';
import { firstValueFrom } from 'rxjs';
import { ChapterService } from '../../../services/chapter.service';
import { DialogService } from '../../../services/dialog.service';
import { Chapter, ContentBlock } from '../../../models/chapter.model';

@Component({
  selector: 'app-text-block-edit',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    FontAwesomeModule,
    QuillModule
  ],
  template: `
    <div class="block-edit-container">
      <div class="header">
        <h1>
          <fa-icon [icon]="faAlignLeft"></fa-icon>
          {{ isEditMode ? 'Editar' : 'Novo' }} Bloco de Texto
        </h1>
      </div>

      <mat-card>
        <mat-card-content>
          <mat-form-field appearance="outline">
            <mat-label>Ordem do Bloco</mat-label>
            <input matInput type="number" [(ngModel)]="block.order" placeholder="1">
          </mat-form-field>

          <div class="editor-label">Conteúdo</div>
          <quill-editor
            [(ngModel)]="block.content"
            [modules]="editorModules"
            placeholder="Digite o conteúdo do bloco..."
            class="quill-editor">
          </quill-editor>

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
      max-width: 900px;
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

    .editor-label {
      color: var(--dnd-text-primary);
      font-size: 14px;
      margin-bottom: 8px;
      font-weight: 500;
    }

    .quill-editor {
      min-height: 300px;
      background-color: var(--dnd-surface);
      border-radius: 4px;
      margin-bottom: 24px;
    }

    .actions {
      display: flex;
      gap: 12px;
    }
  `]
})
export class TextBlockEditComponent implements OnInit {
  faAlignLeft = faAlignLeft;

  block: ContentBlock = {
    type: 'text',
    content: '',
    order: 1
  };

  chapterId = '';
  blockIndex: number | null = null;
  isEditMode = false;

  editorModules = {
    toolbar: [
      ['bold', 'italic', 'underline', 'strike'],
      ['blockquote', 'code-block'],
      [{ 'header': 1 }, { 'header': 2 }],
      [{ 'list': 'ordered'}, { 'list': 'bullet' }],
      [{ 'indent': '-1'}, { 'indent': '+1' }],
      [{ 'size': ['small', false, 'large', 'huge'] }],
      [{ 'header': [1, 2, 3, 4, 5, 6, false] }],
      [{ 'color': [] }, { 'background': [] }],
      [{ 'align': [] }],
      ['clean'],
      ['link']
    ]
  };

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
      }
    });
  }

  async save(): Promise<void> {
    if (!this.block.content) {
      await this.dialogService.alert('Por favor, adicione conteúdo ao bloco');
      return;
    }

    try {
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

      await this.dialogService.alert('Bloco salvo com sucesso!', 'Sucesso');
      this.router.navigate(['/chapters', this.chapterId]);
    } catch (error) {
      console.error('Erro ao salvar bloco:', error);
      await this.dialogService.alert('Erro ao salvar bloco', 'Erro');
    }
  }

  cancel(): void {
    this.router.navigate(['/chapters', this.chapterId]);
  }
}
