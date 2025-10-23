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
import { faSave, faArrowLeft, faUser, faUpload } from '@fortawesome/free-solid-svg-icons';

import { Character } from '../../models/character.model';
import { CharacterService } from '../../services/character.service';
import { StorageService } from '../../services/storage.service';
import { DialogService } from '../../services/dialog.service';

@Component({
  selector: 'app-character-edit',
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
    <div class="character-edit-container">
      <div class="header">
        <button mat-icon-button (click)="goBack()" class="back-button">
          <fa-icon [icon]="faArrowLeft"></fa-icon>
        </button>
        <h1>
          <fa-icon [icon]="faUser" class="title-icon"></fa-icon>
          {{ isNewCharacter ? 'Novo Personagem' : 'Editar Personagem' }}
        </h1>
      </div>

      <mat-card class="edit-card">
        <mat-card-content>
          <div class="form-section">
            <h2>Informações Básicas</h2>
            
            <mat-form-field appearance="outline">
              <mat-label>Nome</mat-label>
              <input matInput [(ngModel)]="character.name" required>
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>Tipo</mat-label>
              <mat-select [(ngModel)]="character.type" required>
                <mat-option value="PC">PC (Personagem Jogador)</mat-option>
                <mat-option value="NPC">NPC (Personagem Não-Jogador)</mat-option>
              </mat-select>
            </mat-form-field>

            <div class="two-column">
              <mat-form-field appearance="outline">
                <mat-label>Raça</mat-label>
                <input matInput [(ngModel)]="character.race">
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>Classe</mat-label>
                <input matInput [(ngModel)]="character.class">
              </mat-form-field>
            </div>

            <div class="two-column">
              <mat-form-field appearance="outline">
                <mat-label>Nível</mat-label>
                <input matInput type="number" [(ngModel)]="character.level">
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>Alinhamento</mat-label>
                <input matInput [(ngModel)]="character.alignment" placeholder="Ex: Neutro e Bom">
              </mat-form-field>
            </div>

            <mat-form-field appearance="outline">
              <mat-label>Antecedente</mat-label>
              <input matInput [(ngModel)]="character.background">
            </mat-form-field>
          </div>

          <div class="form-section">
            <h2>Imagem</h2>
            <div class="image-section">
              <div class="image-input-group">
                <mat-form-field appearance="outline">
                  <mat-label>URL da Imagem</mat-label>
                  <input matInput [(ngModel)]="character.imageUrl" placeholder="https://...">
                </mat-form-field>
                <button mat-raised-button color="accent" (click)="fileInput.click()" [disabled]="uploading">
                  <fa-icon [icon]="faUpload"></fa-icon>
                  {{ uploading ? 'Enviando...' : 'Enviar' }}
                </button>
                <input #fileInput type="file" accept="image/*" (change)="onImageUpload($event)" hidden>
              </div>
              <div class="image-preview" *ngIf="character.imageUrl">
                <img [src]="character.imageUrl" [alt]="character.name">
              </div>
            </div>
          </div>

          <div class="form-section">
            <h2>Atributos</h2>
            <div class="stats-grid" *ngIf="character.stats">
              <mat-form-field appearance="outline">
                <mat-label>Força</mat-label>
                <input matInput type="number" [(ngModel)]="character.stats.strength">
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>Destreza</mat-label>
                <input matInput type="number" [(ngModel)]="character.stats.dexterity">
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>Constituição</mat-label>
                <input matInput type="number" [(ngModel)]="character.stats.constitution">
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>Inteligência</mat-label>
                <input matInput type="number" [(ngModel)]="character.stats.intelligence">
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>Sabedoria</mat-label>
                <input matInput type="number" [(ngModel)]="character.stats.wisdom">
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>Carisma</mat-label>
                <input matInput type="number" [(ngModel)]="character.stats.charisma">
              </mat-form-field>
            </div>
          </div>

          <div class="form-section">
            <h2>Combate</h2>
            <div class="three-column">
              <mat-form-field appearance="outline">
                <mat-label>Classe de Armadura (CA)</mat-label>
                <input matInput type="number" [(ngModel)]="character.armorClass">
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>Pontos de Vida (PV)</mat-label>
                <input matInput type="number" [(ngModel)]="character.hitPoints">
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>Velocidade</mat-label>
                <input matInput type="number" [(ngModel)]="character.speed" placeholder="30">
              </mat-form-field>
            </div>
          </div>

          <div class="form-section">
            <h2>Habilidades</h2>
            <div class="chip-input">
              <mat-form-field appearance="outline">
                <mat-label>Adicionar Habilidade</mat-label>
                <input matInput [(ngModel)]="newAbility" (keyup.enter)="addAbility()">
              </mat-form-field>
              <button mat-raised-button color="primary" (click)="addAbility()">Adicionar</button>
            </div>
            <mat-chip-set>
              <mat-chip *ngFor="let ability of character.abilities" (removed)="removeAbility(ability)">
                {{ ability }}
                <button matChipRemove>
                  <mat-icon>cancel</mat-icon>
                </button>
              </mat-chip>
            </mat-chip-set>
          </div>

          <div class="form-section">
            <h2>Descrição e Notas</h2>
            <mat-form-field appearance="outline">
              <mat-label>Descrição</mat-label>
              <textarea matInput [(ngModel)]="character.description" rows="4"></textarea>
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>Notas</mat-label>
              <textarea matInput [(ngModel)]="character.notes" rows="3"></textarea>
            </mat-form-field>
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
    .character-edit-container {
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

    .two-column {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
    }

    .three-column {
      display: grid;
      grid-template-columns: 1fr 1fr 1fr;
      gap: 16px;
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 16px;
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

    @media (max-width: 768px) {
      .two-column,
      .three-column,
      .stats-grid {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class CharacterEditComponent implements OnInit {
  faSave = faSave;
  faArrowLeft = faArrowLeft;
  faUser = faUser;
  faUpload = faUpload;

  character: Character = {
    name: '',
    type: 'PC',
    stats: {}
  };
  
  isNewCharacter = true;
  newAbility = '';
  uploading = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private location: Location,
    private characterService: CharacterService,
    private storageService: StorageService,
    private dialogService: DialogService
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id && id !== 'new') {
      this.isNewCharacter = false;
      this.loadCharacter(id);
    } else {
      this.character.abilities = [];
    }
  }

  async loadCharacter(id: string): Promise<void> {
    try {
      const character = await firstValueFrom(this.characterService.getCharacter(id));
      if (character) {
        this.character = character;
        if (!this.character.abilities) {
          this.character.abilities = [];
        }
        if (!this.character.stats) {
          this.character.stats = {};
        }
      }
    } catch (error) {
      console.error('Erro ao carregar personagem:', error);
      await this.dialogService.alert('Erro ao carregar personagem');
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
      const path = `characters/${Date.now()}_${file.name}`;
      const url = await this.storageService.uploadImage(file, path);
      this.character.imageUrl = url;
    } catch (error) {
      console.error('Erro ao fazer upload:', error);
      await this.dialogService.alert('Erro ao fazer upload da imagem');
    } finally {
      this.uploading = false;
      event.target.value = '';
    }
  }

  addAbility(): void {
    if (this.newAbility.trim()) {
      if (!this.character.abilities) {
        this.character.abilities = [];
      }
      this.character.abilities.push(this.newAbility.trim());
      this.newAbility = '';
    }
  }

  removeAbility(ability: string): void {
    if (this.character.abilities) {
      const index = this.character.abilities.indexOf(ability);
      if (index >= 0) {
        this.character.abilities.splice(index, 1);
      }
    }
  }

  async save(): Promise<void> {
    if (!this.character.name || !this.character.type) {
      await this.dialogService.alert('Por favor, preencha o nome e tipo do personagem');
      return;
    }

    try {
      if (this.isNewCharacter) {
        await this.characterService.addCharacter(this.character);
      } else {
        await this.characterService.updateCharacter(this.character.id!, this.character);
      }
      this.router.navigate(['/characters']);
    } catch (error) {
      console.error('Erro ao salvar personagem:', error);
      await this.dialogService.alert('Erro ao salvar personagem');
    }
  }

  goBack(): void {
    this.location.back();
  }
}
