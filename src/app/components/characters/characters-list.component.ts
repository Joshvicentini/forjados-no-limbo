import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faUsers, faPlus, faEye, faEdit, faTrash, faUser } from '@fortawesome/free-solid-svg-icons';
import { CharacterService } from '../../services/character.service';
import { AuthService } from '../../services/auth.service';
import { DialogService } from '../../services/dialog.service';
import { Character } from '../../models/character.model';

@Component({
  selector: 'app-characters-list',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatCardModule,
    MatButtonModule,
    MatChipsModule,
    FontAwesomeModule,
  ],
  template: `
    <div class="characters-container">
      <div class="header">
        <h1><fa-icon [icon]="faUsers"></fa-icon> Heróis e NPCs</h1>
      </div>

      @if (pcs.length > 0) {
        <div class="section">
          <h2>Heróis</h2>
          <div class="characters-grid">
            @for (character of pcs; track character.id) {
              <mat-card class="character-card">
                <div
                  class="card-clickable"
                  (click)="router.navigate(['/characters', character.id])"
                >
                  <div class="character-image-container">
                    @if (character.imageUrl) {
                      <img [src]="character.imageUrl" [alt]="character.name" />
                    } @else {
                      <div class="placeholder-image">
                        <fa-icon [icon]="faUser" class="placeholder-icon"></fa-icon>
                      </div>
                    }
                  </div>
                  <mat-card-header>
                    <mat-card-title>{{ character.name }}</mat-card-title>
                    <mat-card-subtitle>
                      <mat-chip-set>
                        <mat-chip color="primary">PC</mat-chip>
                      </mat-chip-set>
                    </mat-card-subtitle>
                  </mat-card-header>
                  <mat-card-content>
                    @if (character.race || character.class) {
                      <p class="char-details">
                        <strong>{{ character.race }} {{ character.class }}</strong>
                      </p>
                    }
                    @if (character.description) {
                      <p class="char-description">
                        {{ character.description | slice: 0 : 100
                        }}{{ character.description.length > 100 ? '...' : '' }}
                      </p>
                    }
                  </mat-card-content>
                </div>
                <mat-card-actions>
                  @if (authService.isAuthenticated) {
                    <button
                      mat-button
                      (click)="
                        router.navigate(['/characters', character.id, 'edit']);
                        $event.stopPropagation()
                      "
                    >
                      <fa-icon [icon]="faEdit"></fa-icon>
                      <span>Editar</span>
                    </button>
                    <button
                      mat-button
                      color="warn"
                      (click)="onDelete(character.id!); $event.stopPropagation()"
                    >
                      <fa-icon [icon]="faTrash"></fa-icon>
                      <span>Excluir</span>
                    </button>
                  } @else {
                    <button
                      mat-button
                      class="btn-view"
                      (click)="router.navigate(['/characters', character.id])"
                    >
                      <fa-icon [icon]="faEye"></fa-icon>
                      <span>Ver Detalhes</span>
                    </button>
                  }
                </mat-card-actions>
              </mat-card>
            }
          </div>
        </div>
      }

      @if (npcs.length > 0) {
        <div class="section">
          <h2>NPCs</h2>
          <div class="characters-grid">
            @for (character of npcs; track character.id) {
              <mat-card class="character-card">
                <div
                  class="card-clickable"
                  (click)="router.navigate(['/characters', character.id])"
                >
                  <div class="character-image-container">
                    @if (character.imageUrl) {
                      <img [src]="character.imageUrl" [alt]="character.name" />
                    } @else {
                      <div class="placeholder-image">
                        <fa-icon [icon]="faUser" class="placeholder-icon"></fa-icon>
                      </div>
                    }
                  </div>
                  <mat-card-header>
                    <mat-card-title>{{ character.name }}</mat-card-title>
                    <mat-card-subtitle>
                      <mat-chip-set>
                        <mat-chip color="accent">NPC</mat-chip>
                      </mat-chip-set>
                    </mat-card-subtitle>
                  </mat-card-header>
                  <mat-card-content>
                    @if (character.race || character.class) {
                      <p class="char-details">
                        <strong>{{ character.race }} {{ character.class }}</strong>
                      </p>
                    }
                    @if (character.description) {
                      <p class="char-description">
                        {{ character.description | slice: 0 : 100
                        }}{{ character.description.length > 100 ? '...' : '' }}
                      </p>
                    }
                  </mat-card-content>
                </div>
                <mat-card-actions>
                  @if (authService.isAuthenticated) {
                    <button
                      mat-button
                      (click)="
                        router.navigate(['/characters', character.id, 'edit']);
                        $event.stopPropagation()
                      "
                    >
                      <fa-icon [icon]="faEdit"></fa-icon>
                      <span>Editar</span>
                    </button>
                    <button
                      mat-button
                      color="warn"
                      (click)="onDelete(character.id!); $event.stopPropagation()"
                    >
                      <fa-icon [icon]="faTrash"></fa-icon>
                      <span>Excluir</span>
                    </button>
                  } @else {
                    <button
                      mat-button
                      class="btn-view"
                      (click)="router.navigate(['/characters', character.id])"
                    >
                      <fa-icon [icon]="faEye"></fa-icon>
                      <span>Ver Detalhes</span>
                    </button>
                  }
                </mat-card-actions>
              </mat-card>
            }
          </div>
        </div>
      }

      @if (authService.isAuthenticated) {
        <button mat-fab class="fab-add" (click)="router.navigate(['/characters/new'])">
          <fa-icon [icon]="faPlus"></fa-icon>
        </button>
      }
    </div>
  `,
  styles: [
    `
      .characters-container {
        max-width: 1200px;
        margin: 0 auto;
      }

      .header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 32px;
      }

      .header fa-icon {
        color: var(--dnd-accent);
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

      .characters-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
        gap: 24px;
      }

      .character-card {
        transition: transform 0.3s ease;
      }

      .character-card:hover {
        transform: translateY(-4px);
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.4);
        border-color: var(--dnd-accent);
      }

      .card-clickable {
        cursor: pointer;
      }

      .section {
        margin-bottom: 48px;
      }

      .section h2 {
        color: var(--dnd-text-primary);
        font-size: 24px;
        font-weight: 600;
        margin-bottom: 24px;
        border-bottom: 2px solid var(--dnd-accent);
        padding-bottom: 8px;
      }

      .character-image-container {
        height: 250px;
        background: var(--dnd-surface);
        display: flex;
        align-items: center;
        justify-content: center;
        overflow: hidden;
      }

      .character-image-container img {
        width: 100%;
        height: 100%;
        object-fit: contain;
      }

      .placeholder-image {
        width: 100%;
        height: 100%;
        background: linear-gradient(135deg, var(--dnd-surface), var(--dnd-card-bg));
        display: flex;
        align-items: center;
        justify-content: center;
      }

      .placeholder-icon {
        font-size: 64px;
        color: var(--dnd-text-secondary);
        opacity: 0.3;
      }

      mat-card-title {
        color: var(--dnd-text-primary);
        font-weight: 600;
      }

      mat-card-subtitle {
        margin-top: 8px;
      }

      .char-details {
        color: var(--dnd-accent);
        margin-bottom: 8px;
      }

      .char-description {
        color: var(--dnd-text-secondary);
      }

      mat-card-actions button {
        display: flex;
        align-items: center;
        gap: 6px;
      }

      .btn-view {
        color: var(--dnd-accent) !important;
      }

      .btn-view:hover {
        background-color: rgba(197, 49, 49, 0.1) !important;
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

      .fab-add fa-icon {
        font-size: 24px;
      }
    `,
  ],
})
export class CharactersListComponent implements OnInit {
  characters: Character[] = [];
  pcs: Character[] = [];
  npcs: Character[] = [];

  faUsers = faUsers;
  faPlus = faPlus;
  faEye = faEye;
  faEdit = faEdit;
  faTrash = faTrash;
  faUser = faUser;

  constructor(
    private characterService: CharacterService,
    public authService: AuthService,
    public router: Router,
    private dialogService: DialogService,
  ) {}

  ngOnInit(): void {
    this.characterService.getCharacters().subscribe((chars) => {
      this.characters = chars;
      this.pcs = chars.filter((c) => c.type === 'PC');
      this.npcs = chars.filter((c) => c.type === 'NPC');
    });
  }

  async onDelete(id: string): Promise<void> {
    const confirmed = await this.dialogService.confirm(
      'Excluir este personagem?',
      'Excluir Personagem',
    );
    if (confirmed) {
      this.characterService.deleteCharacter(id).then(() => {
        this.characters = this.characters.filter((c) => c.id !== id);
      });
    }
  }
}
