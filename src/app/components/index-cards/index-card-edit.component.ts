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
import { MatChipsModule } from '@angular/material/chips';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faSave, faArrowLeft, faStickyNote, faUpload } from '@fortawesome/free-solid-svg-icons';

import { IndexCard } from '../../models/index-card.model';
import { IndexCardService } from '../../services/index-card.service';
import { StorageService } from '../../services/storage.service';
import { DialogService } from '../../services/dialog.service';

@Component({
  selector: 'app-index-card-edit',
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
    MatChipsModule,
    FontAwesomeModule
  ],
  template: `
    <div class="index-card-edit-container">
      <div class="header">
        <button mat-icon-button (click)="goBack()" class="back-button">
          <fa-icon [icon]="faArrowLeft"></fa-icon>
        </button>
        <h1>
          <fa-icon [icon]="faStickyNote" class="title-icon"></fa-icon>
          {{ isNewCard ? 'Nova Ficha' : 'Editar Ficha' }}
        </h1>
      </div>

      <mat-card class="edit-card">
        <mat-card-content>
          <div class="form-section">
            <h2>Informações Básicas</h2>
            
            <mat-form-field appearance="outline">
              <mat-label>Título</mat-label>
              <input matInput [(ngModel)]="card.title" required>
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>Categoria</mat-label>
              <mat-select [(ngModel)]="card.category" required>
                <mat-option value="quest">Missão</mat-option>
                <mat-option value="item">Item</mat-option>
                <mat-option value="plot">Trama</mat-option>
                <mat-option value="note">Nota</mat-option>
                <mat-option value="other">Outro</mat-option>
              </mat-select>
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>Prioridade</mat-label>
              <mat-select [(ngModel)]="card.priority">
                <mat-option value="low">Baixa</mat-option>
                <mat-option value="medium">Média</mat-option>
                <mat-option value="high">Alta</mat-option>
              </mat-select>
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>Conteúdo</mat-label>
              <textarea matInput [(ngModel)]="card.content" rows="6" required></textarea>
            </mat-form-field>
          </div>

          <div class="form-section">
            <h2>Imagem</h2>
            <div class="image-section">
              <div class="image-input-group">
                <mat-form-field appearance="outline">
                  <mat-label>URL da Imagem</mat-label>
                  <input matInput [(ngModel)]="card.imageUrl" placeholder="https://...">
                </mat-form-field>
                <button mat-raised-button color="accent" (click)="fileInput.click()" [disabled]="uploading">
                  <fa-icon [icon]="faUpload"></fa-icon>
                  {{ uploading ? 'Enviando...' : 'Enviar' }}
                </button>
                <input #fileInput type="file" accept="image/*" (change)="onImageUpload($event)" hidden>
              </div>
              <div class="image-preview" *ngIf="card.imageUrl">
                <img [src]="card.imageUrl" [alt]="card.title">
              </div>
            </div>
          </div>

          <div class="form-section">
            <h2>Tags</h2>
            <div class="chip-input">
              <mat-form-field appearance="outline">
                <mat-label>Adicionar Tag</mat-label>
                <input matInput [(ngModel)]="newTag" (keyup.enter)="addTag()">
              </mat-form-field>
              <button mat-raised-button color="primary" (click)="addTag()">Adicionar</button>
            </div>
            <mat-chip-set>
              <mat-chip *ngFor="let tag of card.tags" (removed)="removeTag(tag)">
                {{ tag }}
                <button matChipRemove>
                  <mat-icon>cancel</mat-icon>
                </button>
              </mat-chip>
            </mat-chip-set>
          </div>

          <div class="form-section">
            <h2>Personagens Relacionados</h2>
            <div class="chip-input">
              <mat-form-field appearance="outline">
                <mat-label>Adicionar Personagem</mat-label>
                <input matInput [(ngModel)]="newCharacter" (keyup.enter)="addCharacter()">
              </mat-form-field>
              <button mat-raised-button color="primary" (click)="addCharacter()">Adicionar</button>
            </div>
            <mat-chip-set>
              <mat-chip *ngFor="let character of card.relatedCharacters" (removed)="removeCharacter(character)">
                {{ character }}
                <button matChipRemove>
                  <mat-icon>cancel</mat-icon>
                </button>
              </mat-chip>
            </mat-chip-set>
          </div>

          <div class="form-section">
            <h2>Localizações Relacionadas</h2>
            <div class="chip-input">
              <mat-form-field appearance="outline">
                <mat-label>Adicionar Localização</mat-label>
                <input matInput [(ngModel)]="newLocation" (keyup.enter)="addLocation()">
              </mat-form-field>
              <button mat-raised-button color="primary" (click)="addLocation()">Adicionar</button>
            </div>
            <mat-chip-set>
              <mat-chip *ngFor="let location of card.relatedLocations" (removed)="removeLocation(location)">
                {{ location }}
                <button matChipRemove>
                  <mat-icon>cancel</mat-icon>
                </button>
              </mat-chip>
            </mat-chip-set>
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
    .index-card-edit-container {
      padding: 20px;
      max-width: 1200px;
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

    .form-section h2 {
      color: var(--dnd-gold);
      margin-bottom: 16px;
      font-size: 1.3em;
    }

    mat-form-field {
      width: 100%;
    }

    .image-section {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .image-input-group {
      display: flex;
      gap: 12px;
      align-items: flex-start;
    }

    .image-input-group mat-form-field {
      flex: 1;
    }

    .image-preview {
      max-width: 300px;
      border-radius: 8px;
      overflow: hidden;
      border: 2px solid var(--dnd-border);
    }

    .image-preview img {
      width: 100%;
      height: auto;
      display: block;
    }

    .chip-input {
      display: flex;
      gap: 12px;
      margin-bottom: 16px;
    }

    .chip-input mat-form-field {
      flex: 1;
    }

    mat-chip-set {
      margin-top: 8px;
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
  `]
})
export class IndexCardEditComponent implements OnInit {
  faSave = faSave;
  faArrowLeft = faArrowLeft;
  faStickyNote = faStickyNote;
  faUpload = faUpload;

  card: IndexCard = {
    title: '',
    category: 'note',
    content: ''
  };
  
  isNewCard = true;
  newTag = '';
  newCharacter = '';
  newLocation = '';
  uploading = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private location: Location,
    private indexCardService: IndexCardService,
    private storageService: StorageService,
    private dialogService: DialogService
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id && id !== 'new') {
      this.isNewCard = false;
      this.loadCard(id);
    } else {
      this.card.tags = [];
      this.card.relatedCharacters = [];
      this.card.relatedLocations = [];
    }
  }

  async loadCard(id: string): Promise<void> {
    try {
      const card = await firstValueFrom(this.indexCardService.getIndexCard(id));
      if (card) {
        this.card = card;
        if (!this.card.tags) this.card.tags = [];
        if (!this.card.relatedCharacters) this.card.relatedCharacters = [];
        if (!this.card.relatedLocations) this.card.relatedLocations = [];
      }
    } catch (error) {
      console.error('Erro ao carregar ficha:', error);
      await this.dialogService.alert('Erro ao carregar ficha');
      this.goBack();
    }
  }

  async onImageUpload(event: any): Promise<void> {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      await this.dialogService.alert('Por favor, selecione apenas arquivos de imagem');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      await this.dialogService.alert('Imagem muito grande. Tamanho máximo: 5MB');
      return;
    }

    try {
      this.uploading = true;
      const path = `index-cards/${Date.now()}_${file.name}`;
      const url = await this.storageService.uploadImage(file, path);
      this.card.imageUrl = url;
    } catch (error) {
      console.error('Erro ao fazer upload:', error);
      await this.dialogService.alert('Erro ao fazer upload da imagem');
    } finally {
      this.uploading = false;
      event.target.value = '';
    }
  }

  addTag(): void {
    if (this.newTag.trim()) {
      if (!this.card.tags) {
        this.card.tags = [];
      }
      this.card.tags.push(this.newTag.trim());
      this.newTag = '';
    }
  }

  removeTag(tag: string): void {
    if (this.card.tags) {
      const index = this.card.tags.indexOf(tag);
      if (index >= 0) {
        this.card.tags.splice(index, 1);
      }
    }
  }

  addCharacter(): void {
    if (this.newCharacter.trim()) {
      if (!this.card.relatedCharacters) {
        this.card.relatedCharacters = [];
      }
      this.card.relatedCharacters.push(this.newCharacter.trim());
      this.newCharacter = '';
    }
  }

  removeCharacter(character: string): void {
    if (this.card.relatedCharacters) {
      const index = this.card.relatedCharacters.indexOf(character);
      if (index >= 0) {
        this.card.relatedCharacters.splice(index, 1);
      }
    }
  }

  addLocation(): void {
    if (this.newLocation.trim()) {
      if (!this.card.relatedLocations) {
        this.card.relatedLocations = [];
      }
      this.card.relatedLocations.push(this.newLocation.trim());
      this.newLocation = '';
    }
  }

  removeLocation(location: string): void {
    if (this.card.relatedLocations) {
      const index = this.card.relatedLocations.indexOf(location);
      if (index >= 0) {
        this.card.relatedLocations.splice(index, 1);
      }
    }
  }

  async save(): Promise<void> {
    if (!this.card.title || !this.card.category || !this.card.content) {
      await this.dialogService.alert('Por favor, preencha título, categoria e conteúdo');
      return;
    }

    try {
      if (this.isNewCard) {
        await this.indexCardService.addIndexCard(this.card);
      } else {
        await this.indexCardService.updateIndexCard(this.card.id!, this.card);
      }
      this.router.navigate(['/index-cards']);
    } catch (error) {
      console.error('Erro ao salvar ficha:', error);
      await this.dialogService.alert('Erro ao salvar ficha');
    }
  }

  goBack(): void {
    this.location.back();
  }
}
