import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faImage, faUpload, faLink } from '@fortawesome/free-solid-svg-icons';
import { firstValueFrom } from 'rxjs';
import { ChapterService } from '../../../services/chapter.service';
import { StorageService } from '../../../services/storage.service';
import { DialogService } from '../../../services/dialog.service';
import { Chapter, ContentBlock } from '../../../models/chapter.model';

@Component({
  selector: 'app-image-block-edit',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    FontAwesomeModule
  ],
  template: `
    <div class="block-edit-container">
      <div class="header">
        <h1>
          <fa-icon [icon]="faImage"></fa-icon>
          {{ isEditMode ? 'Editar' : 'Novo' }} Bloco de Imagem
        </h1>
      </div>

      <mat-card>
        <mat-card-content>
          <mat-form-field appearance="outline">
            <mat-label>Ordem do Bloco</mat-label>
            <input matInput type="number" [(ngModel)]="block.order" placeholder="1">
          </mat-form-field>

          <div class="upload-section">
            <h3>Escolha a Imagem</h3>
            <div class="upload-options">
              <input #fileInput type="file" accept="image/*" (change)="onFileSelected($event)" style="display: none">
              
              <button mat-raised-button color="accent" (click)="fileInput.click()" [disabled]="uploading">
                <fa-icon [icon]="faUpload"></fa-icon>
                Fazer Upload de Arquivo
              </button>
              
              <span class="divider">ou</span>
              
              <button mat-stroked-button (click)="useUrlMode = !useUrlMode">
                <fa-icon [icon]="faLink"></fa-icon>
                {{ useUrlMode ? 'Esconder' : 'Usar' }} URL
              </button>
            </div>

            @if (selectedFileName) {
              <p class="file-info">
                Arquivo selecionado: <strong>{{ selectedFileName }}</strong>
              </p>
            }

            @if (uploading) {
              <div class="upload-progress">
                <mat-spinner diameter="30"></mat-spinner>
                <span>Fazendo upload da imagem...</span>
              </div>
            }

            @if (useUrlMode) {
              <mat-form-field appearance="outline">
                <mat-label>URL da Imagem</mat-label>
                <input matInput [(ngModel)]="block.imageUrl" placeholder="https://...">
              </mat-form-field>
            }
          </div>

          <mat-form-field appearance="outline">
            <mat-label>Legenda (opcional)</mat-label>
            <textarea matInput [(ngModel)]="block.imageCaption" rows="2" 
                      placeholder="Descrição da imagem"></textarea>
          </mat-form-field>

          @if (block.imageUrl) {
            <div class="image-preview">
              <p class="preview-label">Pré-visualização:</p>
              <img [src]="block.imageUrl" [alt]="block.imageCaption || 'Pré-visualização'">
            </div>
          }

          <div class="actions">
            <button mat-raised-button color="primary" (click)="save()" [disabled]="uploading">
              Salvar
            </button>
            <button mat-button (click)="cancel()" [disabled]="uploading">Cancelar</button>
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

    .image-preview {
      margin: 24px 0;
    }

    .preview-label {
      color: var(--dnd-text-primary);
      font-weight: 500;
      margin-bottom: 12px;
    }

    .image-preview img {
      max-width: 100%;
      max-height: 400px;
      border-radius: 8px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
    }

    .actions {
      display: flex;
      gap: 12px;
    }

    .upload-section {
      margin-bottom: 24px;
      padding: 20px;
      background-color: var(--dnd-surface);
      border-radius: 8px;
    }

    .upload-section h3 {
      color: var(--dnd-text-primary);
      font-size: 18px;
      margin: 0 0 16px 0;
    }

    .upload-options {
      display: flex;
      align-items: center;
      gap: 16px;
      flex-wrap: wrap;
    }

    .divider {
      color: var(--dnd-text-secondary);
      font-size: 14px;
    }

    .file-info {
      margin-top: 12px;
      padding: 12px;
      background-color: var(--dnd-card-bg);
      border-radius: 4px;
      color: var(--dnd-text-primary);
      border-left: 3px solid var(--dnd-accent);
    }

    .file-info strong {
      color: var(--dnd-accent);
    }

    .upload-progress {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-top: 12px;
      color: var(--dnd-text-primary);
    }
  `]
})
export class ImageBlockEditComponent implements OnInit {
  faImage = faImage;
  faUpload = faUpload;
  faLink = faLink;

  block: ContentBlock = {
    type: 'image',
    content: '',
    order: 1,
    imageUrl: '',
    imageCaption: ''
  };

  chapterId = '';
  blockIndex: number | null = null;
  isEditMode = false;
  uploading = false;
  useUrlMode = false;
  selectedFileName = '';

  constructor(
    private chapterService: ChapterService,
    private storageService: StorageService,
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

  async onFileSelected(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    if (!input.files || input.files.length === 0) {
      return;
    }

    const file = input.files[0];
    this.selectedFileName = file.name;

    // Validar tipo de arquivo
    if (!file.type.startsWith('image/')) {
      await this.dialogService.alert('Por favor, selecione um arquivo de imagem válido', 'Arquivo Inválido');
      this.selectedFileName = '';
      input.value = '';
      return;
    }

    // Validar tamanho (máximo 5MB)
    const maxSize = 5 * 1024 * 1024; // 5MB em bytes
    if (file.size > maxSize) {
      await this.dialogService.alert('O arquivo é muito grande. Tamanho máximo: 5MB', 'Arquivo Muito Grande');
      this.selectedFileName = '';
      input.value = '';
      return;
    }

    try {
      this.uploading = true;
      
      // Criar caminho único para o arquivo
      const timestamp = Date.now();
      const fileName = `chapters/${this.chapterId}/images/${timestamp}_${file.name}`;
      
      // Fazer upload
      const downloadUrl = await this.storageService.uploadImage(file, fileName);
      
      // Atualizar URL do bloco
      this.block.imageUrl = downloadUrl;
      this.useUrlMode = false; // Esconder campo de URL
      
      await this.dialogService.alert('Imagem enviada com sucesso!', 'Sucesso');
    } catch (error) {
      console.error('Erro ao fazer upload:', error);
      await this.dialogService.alert('Erro ao fazer upload da imagem. Tente novamente.', 'Erro');
      this.selectedFileName = '';
      input.value = '';
    } finally {
      this.uploading = false;
    }
  }

  async save(): Promise<void> {
    if (!this.block.imageUrl) {
      await this.dialogService.alert('Por favor, faça upload de uma imagem ou adicione a URL', 'Imagem Necessária');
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
