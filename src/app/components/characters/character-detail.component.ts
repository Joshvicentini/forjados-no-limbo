import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faUser, faArrowLeft, faEdit, faShield, faHeart, faRunning, faDice, faScroll, faUsers } from '@fortawesome/free-solid-svg-icons';
import { CharacterService } from '../../services/character.service';
import { AuthService } from '../../services/auth.service';
import { Character } from '../../models/character.model';

@Component({
  selector: 'app-character-detail',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatCardModule,
    MatButtonModule,
    MatChipsModule,
    FontAwesomeModule
  ],
  template: `
    <div class="detail-container">
      @if (character) {
        <div class="header">
          <div class="header-actions">
            <button mat-button (click)="router.navigate(['/characters'])">
              <fa-icon [icon]="faArrowLeft"></fa-icon>
              <span>Voltar</span>
            </button>
            @if (authService.isAuthenticated) {
              <button mat-raised-button class="btn-edit" (click)="router.navigate(['/characters', character.id, 'edit'])">
                <fa-icon [icon]="faEdit"></fa-icon>
                <span>Editar</span>
              </button>
            }
          </div>
        </div>

        <div class="detail-content">
          <mat-card class="main-card">
            <div class="character-header">
              <div class="header-content">
                <div class="title-section">
                  <h1>
                    <fa-icon [icon]="faUser"></fa-icon>
                    {{ character.name }}
                  </h1>
                  <div class="subtitle-row">
                    @if (character.type) {
                      <mat-chip [class]="character.type === 'PC' ? 'pc-chip' : 'npc-chip'">
                        {{ character.type === 'PC' ? 'Herói' : 'NPC' }}
                      </mat-chip>
                    }
                    @if (character.race || character.class) {
                      <p class="character-info">
                        @if (character.race) {
                          <span>{{ character.race }}</span>
                        }
                        @if (character.race && character.class) {
                          <span class="separator">•</span>
                        }
                        @if (character.class) {
                          <span>{{ character.class }}</span>
                          @if (character.level) {
                            <span> Nível {{ character.level }}</span>
                          }
                        }
                      </p>
                    }
                  </div>
                </div>

                @if (character.imageUrl) {
                  <div class="image-container">
                    <img [src]="character.imageUrl" [alt]="character.name" class="character-image">
                  </div>
                } @else {
                  <div class="placeholder-image">
                    <fa-icon [icon]="faUser" class="placeholder-icon"></fa-icon>
                  </div>
                }
              </div>

              @if (character.alignment || character.background) {
                <div class="meta-info">
                  @if (character.alignment) {
                    <div class="meta-item">
                      <strong>Tendência:</strong> {{ character.alignment }}
                    </div>
                  }
                  @if (character.background) {
                    <div class="meta-item">
                      <strong>Antecedente:</strong> {{ character.background }}
                    </div>
                  }
                </div>
              }
            </div>

            @if (character.armorClass !== undefined || character.hitPoints !== undefined || character.speed !== undefined) {
              <mat-card-content>
                <h2>
                  <fa-icon [icon]="faShield"></fa-icon>
                  Estatísticas de Combate
                </h2>
                <div class="combat-stats">
                  @if (character.armorClass !== undefined) {
                    <div class="stat-box">
                      <fa-icon [icon]="faShield" class="stat-icon"></fa-icon>
                      <div class="stat-value">{{ character.armorClass }}</div>
                      <div class="stat-label">CA</div>
                    </div>
                  }
                  @if (character.hitPoints !== undefined) {
                    <div class="stat-box">
                      <fa-icon [icon]="faHeart" class="stat-icon"></fa-icon>
                      <div class="stat-value">{{ character.hitPoints }}</div>
                      <div class="stat-label">PV</div>
                    </div>
                  }
                  @if (character.speed !== undefined) {
                    <div class="stat-box">
                      <fa-icon [icon]="faRunning" class="stat-icon"></fa-icon>
                      <div class="stat-value">{{ character.speed }}</div>
                      <div class="stat-label">Velocidade</div>
                    </div>
                  }
                </div>
              </mat-card-content>
            }

            @if (character.stats) {
              <mat-card-content>
                <h2>
                  <fa-icon [icon]="faDice"></fa-icon>
                  Atributos
                </h2>
                <div class="attributes-grid">
                  @if (character.stats.strength !== undefined) {
                    <div class="attribute-box">
                      <div class="attribute-name">FOR</div>
                      <div class="attribute-value">{{ character.stats.strength }}</div>
                      <div class="attribute-modifier">{{ getModifier(character.stats.strength) }}</div>
                    </div>
                  }
                  @if (character.stats.dexterity !== undefined) {
                    <div class="attribute-box">
                      <div class="attribute-name">DES</div>
                      <div class="attribute-value">{{ character.stats.dexterity }}</div>
                      <div class="attribute-modifier">{{ getModifier(character.stats.dexterity) }}</div>
                    </div>
                  }
                  @if (character.stats.constitution !== undefined) {
                    <div class="attribute-box">
                      <div class="attribute-name">CON</div>
                      <div class="attribute-value">{{ character.stats.constitution }}</div>
                      <div class="attribute-modifier">{{ getModifier(character.stats.constitution) }}</div>
                    </div>
                  }
                  @if (character.stats.intelligence !== undefined) {
                    <div class="attribute-box">
                      <div class="attribute-name">INT</div>
                      <div class="attribute-value">{{ character.stats.intelligence }}</div>
                      <div class="attribute-modifier">{{ getModifier(character.stats.intelligence) }}</div>
                    </div>
                  }
                  @if (character.stats.wisdom !== undefined) {
                    <div class="attribute-box">
                      <div class="attribute-name">SAB</div>
                      <div class="attribute-value">{{ character.stats.wisdom }}</div>
                      <div class="attribute-modifier">{{ getModifier(character.stats.wisdom) }}</div>
                    </div>
                  }
                  @if (character.stats.charisma !== undefined) {
                    <div class="attribute-box">
                      <div class="attribute-name">CAR</div>
                      <div class="attribute-value">{{ character.stats.charisma }}</div>
                      <div class="attribute-modifier">{{ getModifier(character.stats.charisma) }}</div>
                    </div>
                  }
                </div>
              </mat-card-content>
            }

            @if (character.abilities && character.abilities.length > 0) {
              <mat-card-content>
                <h2>
                  <fa-icon [icon]="faScroll"></fa-icon>
                  Habilidades
                </h2>
                <div class="abilities-list">
                  @for (ability of character.abilities; track ability) {
                    <mat-chip class="ability-chip">{{ ability }}</mat-chip>
                  }
                </div>
              </mat-card-content>
            }

            @if (character.description) {
              <mat-card-content>
                <h2>Descrição</h2>
                <p class="description">{{ character.description }}</p>
              </mat-card-content>
            }

            @if (character.notes) {
              <mat-card-content>
                <h2>Notas</h2>
                <p class="notes">{{ character.notes }}</p>
              </mat-card-content>
            }
          </mat-card>
        </div>
      } @else {
        <div class="loading">
          <p>Carregando...</p>
        </div>
      }
    </div>
  `,
  styles: [`
    .detail-container {
      max-width: 1200px;
      margin: 0 auto;
    }

    .header {
      margin-bottom: 24px;
    }

    .header-actions {
      display: flex;
      gap: 12px;
      align-items: center;
    }

    .header-actions button {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .btn-edit {
      background-color: var(--dnd-accent) !important;
      color: white !important;
    }

    .btn-edit:hover {
      background-color: #d63d3d !important;
    }

    .main-card {
      background: var(--dnd-card-bg);
      border: 1px solid var(--dnd-border);
    }

    .character-header {
      padding: 24px;
    }

    .header-content {
      display: flex;
      gap: 32px;
      align-items: start;
      margin-bottom: 24px;
    }

    .title-section {
      flex: 1;
    }

    .title-section h1 {
      font-size: 36px;
      font-weight: 700;
      color: var(--dnd-text-primary);
      margin: 0 0 16px 0;
      display: flex;
      align-items: center;
      gap: 16px;
    }

    .title-section h1 fa-icon {
      color: var(--dnd-accent);
    }

    .subtitle-row {
      display: flex;
      align-items: center;
      gap: 16px;
      flex-wrap: wrap;
    }

    .pc-chip {
      background-color: var(--dnd-accent) !important;
      color: white !important;
      font-weight: 600;
    }

    .npc-chip {
      background-color: var(--dnd-surface) !important;
      color: var(--dnd-text-secondary) !important;
      border: 1px solid var(--dnd-border) !important;
    }

    .character-info {
      font-size: 18px;
      color: var(--dnd-text-secondary);
      margin: 0;
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .separator {
      opacity: 0.5;
    }

    .image-container {
      width: 300px;
      height: 300px;
      flex-shrink: 0;
    }

    .character-image {
      width: 100%;
      height: 100%;
      object-fit: contain;
      border-radius: 8px;
      border: 2px solid var(--dnd-border);
    }

    .placeholder-image {
      width: 300px;
      height: 300px;
      background: linear-gradient(135deg, var(--dnd-surface), var(--dnd-card-bg));
      border-radius: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
      border: 2px solid var(--dnd-border);
    }

    .placeholder-icon {
      font-size: 100px;
      color: var(--dnd-text-secondary);
      opacity: 0.3;
    }

    .meta-info {
      display: flex;
      gap: 32px;
      padding: 16px;
      background: var(--dnd-surface);
      border-radius: 8px;
      flex-wrap: wrap;
    }

    .meta-item {
      color: var(--dnd-text-secondary);
      font-size: 14px;
    }

    .meta-item strong {
      color: var(--dnd-text-primary);
      margin-right: 8px;
    }

    mat-card-content {
      padding: 24px;
      border-top: 1px solid var(--dnd-border);
    }

    h2 {
      font-size: 24px;
      font-weight: 600;
      color: var(--dnd-text-primary);
      margin: 0 0 16px 0;
      display: flex;
      align-items: center;
      gap: 12px;
    }

    h2 fa-icon {
      color: var(--dnd-accent);
    }

    .combat-stats {
      display: flex;
      gap: 24px;
      flex-wrap: wrap;
    }

    .stat-box {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 20px;
      background: var(--dnd-surface);
      border-radius: 8px;
      min-width: 120px;
      border: 1px solid var(--dnd-border);
    }

    .stat-icon {
      font-size: 32px;
      color: var(--dnd-accent);
      margin-bottom: 8px;
    }

    .stat-value {
      font-size: 32px;
      font-weight: 700;
      color: var(--dnd-text-primary);
      margin-bottom: 4px;
    }

    .stat-label {
      font-size: 12px;
      color: var(--dnd-text-secondary);
      text-transform: uppercase;
      letter-spacing: 1px;
    }

    .attributes-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(100px, 1fr));
      gap: 16px;
      max-width: 700px;
    }

    .attribute-box {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 16px;
      background: var(--dnd-surface);
      border-radius: 8px;
      border: 1px solid var(--dnd-border);
    }

    .attribute-name {
      font-size: 12px;
      color: var(--dnd-text-secondary);
      text-transform: uppercase;
      letter-spacing: 1px;
      margin-bottom: 8px;
    }

    .attribute-value {
      font-size: 24px;
      font-weight: 700;
      color: var(--dnd-text-primary);
      margin-bottom: 4px;
    }

    .attribute-modifier {
      font-size: 14px;
      color: var(--dnd-accent);
      font-weight: 600;
    }

    .abilities-list {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
    }

    .ability-chip {
      background-color: var(--dnd-surface) !important;
      color: var(--dnd-text-primary) !important;
      border: 1px solid var(--dnd-border) !important;
      font-size: 14px;
    }

    .description,
    .notes {
      color: var(--dnd-text-secondary);
      line-height: 1.8;
      font-size: 16px;
      margin: 0;
      white-space: pre-wrap;
    }

    .loading {
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 400px;
      color: var(--dnd-text-secondary);
      font-size: 18px;
    }
  `]
})
export class CharacterDetailComponent implements OnInit {
  character: Character | null = null;

  faUser = faUser;
  faArrowLeft = faArrowLeft;
  faEdit = faEdit;
  faShield = faShield;
  faHeart = faHeart;
  faRunning = faRunning;
  faDice = faDice;
  faScroll = faScroll;

  constructor(
    private route: ActivatedRoute,
    public router: Router,
    private characterService: CharacterService,
    public authService: AuthService
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.characterService.getCharacter(id).subscribe(char => {
        this.character = char || null;
      });
    }
  }

  getModifier(value: number): string {
    const modifier = Math.floor((value - 10) / 2);
    return modifier >= 0 ? `+${modifier}` : `${modifier}`;
  }
}
