import { Component, OnInit } from '@angular/core';
import { CommonModule, Location as NgLocation } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { firstValueFrom } from 'rxjs';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faSave, faArrowLeft, faMapMarkerAlt, faUpload, faTrash } from '@fortawesome/free-solid-svg-icons';

import { Location } from '../../models/location.model';
import { LocationService } from '../../services/location.service';
import { StorageService } from '../../services/storage.service';
import { DialogService } from '../../services/dialog.service';

@Component({
  selector: 'app-location-edit',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    FontAwesomeModule
  ],
  template: `
    <div class="location-edit-container">
      <div class="header">
        <button mat-icon-button (click)="goBack()" class="back-button">
          <fa-icon [icon]="faArrowLeft"></fa-icon>
        </button>
        <h1>
          <fa-icon [icon]="faMapMarkerAlt" class="title-icon"></fa-icon>
          {{ isNewLocation ? 'Nova Localização' : 'Editar Localização' }}
        </h1>
      </div>

      <mat-card class="edit-card">
        <mat-card-content>
          <div class="form-section">
            <h2>Informações Básicas</h2>
            
            <mat-form-field appearance="outline">
              <mat-label>Nome</mat-label>
              <input matInput [(ngModel)]="location.name" required>
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>Tipo</mat-label>
              <input matInput [(ngModel)]="location.type" placeholder="Ex: Cidade, Masmorra, Floresta">
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>Descrição</mat-label>
              <textarea matInput [(ngModel)]="location.description" rows="4"></textarea>
            </mat-form-field>
          </div>

          <div class="form-section">
            <h2>Mapa Principal</h2>
            <div class="image-section">
              <div class="image-input-group">
                <mat-form-field appearance="outline">
                  <mat-label>URL do Mapa</mat-label>
                  <input matInput [(ngModel)]="location.mapImageUrl" placeholder="https://...">
                </mat-form-field>
                <button mat-raised-button color="accent" (click)="mapFileInput.click()" [disabled]="uploading">
                  <fa-icon [icon]="faUpload"></fa-icon>
                  {{ uploading ? 'Enviando...' : 'Enviar' }}
                </button>
                <input #mapFileInput type="file" accept="image/*" (change)="onMapUpload($event)" hidden>
              </div>
              <div class="image-preview" *ngIf="location.mapImageUrl">
                <img [src]="location.mapImageUrl" alt="Mapa">
              </div>
            </div>
          </div>

          <div class="form-section">
            <h2>Galeria de Imagens</h2>
            <div class="image-input-group">
              <mat-form-field appearance="outline">
                <mat-label>URL da Imagem</mat-label>
                <input matInput [(ngModel)]="newImageUrl" placeholder="https://...">
              </mat-form-field>
              <button mat-raised-button color="primary" (click)="addImageUrl()">Adicionar</button>
              <button mat-raised-button color="accent" (click)="imageFileInput.click()" [disabled]="uploading">
                <fa-icon [icon]="faUpload"></fa-icon>
                {{ uploading ? 'Enviando...' : 'Enviar' }}
              </button>
              <input #imageFileInput type="file" accept="image/*" (change)="onImageUpload($event)" hidden>
            </div>
            <div class="image-gallery" *ngIf="location.imageUrls && location.imageUrls.length > 0">
              <div class="gallery-item" *ngFor="let url of location.imageUrls; let i = index">
                <img [src]="url" alt="Imagem da localização">
                <button mat-icon-button color="warn" (click)="removeImage(i)" class="remove-btn">
                  <fa-icon [icon]="faTrash"></fa-icon>
                </button>
              </div>
            </div>
          </div>

          <div class="form-section">
            <h2>Habitantes</h2>
            <div class="chip-input">
              <mat-form-field appearance="outline">
                <mat-label>Adicionar Habitante</mat-label>
                <input matInput [(ngModel)]="newInhabitant" (keyup.enter)="addInhabitant()">
              </mat-form-field>
              <button mat-raised-button color="primary" (click)="addInhabitant()">Adicionar</button>
            </div>
            <mat-chip-set>
              <mat-chip *ngFor="let inhabitant of location.inhabitants" (removed)="removeInhabitant(inhabitant)">
                {{ inhabitant }}
                <button matChipRemove>
                  <mat-icon>cancel</mat-icon>
                </button>
              </mat-chip>
            </mat-chip-set>
          </div>

          <div class="form-section">
            <h2>Características Notáveis</h2>
            <div class="chip-input">
              <mat-form-field appearance="outline">
                <mat-label>Adicionar Característica</mat-label>
                <input matInput [(ngModel)]="newFeature" (keyup.enter)="addFeature()">
              </mat-form-field>
              <button mat-raised-button color="primary" (click)="addFeature()">Adicionar</button>
            </div>
            <mat-chip-set>
              <mat-chip *ngFor="let feature of location.notableFeatures" (removed)="removeFeature(feature)">
                {{ feature }}
                <button matChipRemove>
                  <mat-icon>cancel</mat-icon>
                </button>
              </mat-chip>
            </mat-chip-set>
          </div>

          <div class="form-section">
            <h2>Segredos</h2>
            <div class="chip-input">
              <mat-form-field appearance="outline">
                <mat-label>Adicionar Segredo</mat-label>
                <input matInput [(ngModel)]="newSecret" (keyup.enter)="addSecret()">
              </mat-form-field>
              <button mat-raised-button color="primary" (click)="addSecret()">Adicionar</button>
            </div>
            <mat-chip-set>
              <mat-chip *ngFor="let secret of location.secrets" (removed)="removeSecret(secret)">
                {{ secret }}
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
    .location-edit-container {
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
      max-width: 400px;
      border-radius: 8px;
      overflow: hidden;
      border: 2px solid var(--dnd-border);
    }

    .image-preview img {
      width: 100%;
      height: auto;
      display: block;
    }

    .image-gallery {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
      gap: 12px;
      margin-top: 16px;
    }

    .gallery-item {
      position: relative;
      border-radius: 8px;
      overflow: hidden;
      border: 2px solid var(--dnd-border);
    }

    .gallery-item img {
      width: 100%;
      height: 150px;
      object-fit: cover;
      display: block;
    }

    .gallery-item .remove-btn {
      position: absolute;
      top: 4px;
      right: 4px;
      background-color: rgba(0, 0, 0, 0.6);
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

    @media (max-width: 768px) {
      .image-input-group {
        flex-direction: column;
      }
    }
  `]
})
export class LocationEditComponent implements OnInit {
  faSave = faSave;
  faArrowLeft = faArrowLeft;
  faMapMarkerAlt = faMapMarkerAlt;
  faUpload = faUpload;
  faTrash = faTrash;

  location: Location = {
    name: ''
  };
  
  isNewLocation = true;
  newImageUrl = '';
  newInhabitant = '';
  newFeature = '';
  newSecret = '';
  uploading = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private ngLocation: NgLocation,
    private locationService: LocationService,
    private storageService: StorageService,
    private dialogService: DialogService
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id && id !== 'new') {
      this.isNewLocation = false;
      this.loadLocation(id);
    } else {
      this.location.imageUrls = [];
      this.location.inhabitants = [];
      this.location.notableFeatures = [];
      this.location.secrets = [];
    }
  }

  async loadLocation(id: string): Promise<void> {
    try {
      const location = await firstValueFrom(this.locationService.getLocation(id));
      if (location) {
        this.location = location;
        if (!this.location.imageUrls) this.location.imageUrls = [];
        if (!this.location.inhabitants) this.location.inhabitants = [];
        if (!this.location.notableFeatures) this.location.notableFeatures = [];
        if (!this.location.secrets) this.location.secrets = [];
      }
    } catch (error) {
      console.error('Erro ao carregar localização:', error);
      await this.dialogService.alert('Erro ao carregar localização');
      this.goBack();
    }
  }

  async onMapUpload(event: any): Promise<void> {
    await this.uploadImage(event, (url) => {
      this.location.mapImageUrl = url;
    });
  }

  async onImageUpload(event: any): Promise<void> {
    await this.uploadImage(event, (url) => {
      if (!this.location.imageUrls) {
        this.location.imageUrls = [];
      }
      this.location.imageUrls.push(url);
    });
  }

  async uploadImage(event: any, onSuccess: (url: string) => void): Promise<void> {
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
      const path = `locations/${Date.now()}_${file.name}`;
      const url = await this.storageService.uploadImage(file, path);
      onSuccess(url);
    } catch (error) {
      console.error('Erro ao fazer upload:', error);
      await this.dialogService.alert('Erro ao fazer upload da imagem');
    } finally {
      this.uploading = false;
      event.target.value = '';
    }
  }

  addImageUrl(): void {
    if (this.newImageUrl.trim()) {
      if (!this.location.imageUrls) {
        this.location.imageUrls = [];
      }
      this.location.imageUrls.push(this.newImageUrl.trim());
      this.newImageUrl = '';
    }
  }

  removeImage(index: number): void {
    if (this.location.imageUrls) {
      this.location.imageUrls.splice(index, 1);
    }
  }

  addInhabitant(): void {
    if (this.newInhabitant.trim()) {
      if (!this.location.inhabitants) {
        this.location.inhabitants = [];
      }
      this.location.inhabitants.push(this.newInhabitant.trim());
      this.newInhabitant = '';
    }
  }

  removeInhabitant(inhabitant: string): void {
    if (this.location.inhabitants) {
      const index = this.location.inhabitants.indexOf(inhabitant);
      if (index >= 0) {
        this.location.inhabitants.splice(index, 1);
      }
    }
  }

  addFeature(): void {
    if (this.newFeature.trim()) {
      if (!this.location.notableFeatures) {
        this.location.notableFeatures = [];
      }
      this.location.notableFeatures.push(this.newFeature.trim());
      this.newFeature = '';
    }
  }

  removeFeature(feature: string): void {
    if (this.location.notableFeatures) {
      const index = this.location.notableFeatures.indexOf(feature);
      if (index >= 0) {
        this.location.notableFeatures.splice(index, 1);
      }
    }
  }

  addSecret(): void {
    if (this.newSecret.trim()) {
      if (!this.location.secrets) {
        this.location.secrets = [];
      }
      this.location.secrets.push(this.newSecret.trim());
      this.newSecret = '';
    }
  }

  removeSecret(secret: string): void {
    if (this.location.secrets) {
      const index = this.location.secrets.indexOf(secret);
      if (index >= 0) {
        this.location.secrets.splice(index, 1);
      }
    }
  }

  async save(): Promise<void> {
    if (!this.location.name) {
      await this.dialogService.alert('Por favor, preencha o nome da localização');
      return;
    }

    try {
      if (this.isNewLocation) {
        await this.locationService.addLocation(this.location);
      } else {
        await this.locationService.updateLocation(this.location.id!, this.location);
      }
      this.router.navigate(['/locations']);
    } catch (error) {
      console.error('Erro ao salvar localização:', error);
      await this.dialogService.alert('Erro ao salvar localização');
    }
  }

  goBack(): void {
    this.ngLocation.back();
  }
}
