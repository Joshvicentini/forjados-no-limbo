import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { IndexCardService } from '../../services/index-card.service';
import { AuthService } from '../../services/auth.service';
import { DialogService } from '../../services/dialog.service';
import { IndexCard } from '../../models/index-card.model';

@Component({
  selector: 'app-index-cards-list',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule
  ],
  template: `
    <div class="cards-container">
      <div class="header">
        <h1>Fichas</h1>
      </div>

      <div class="cards-grid">
        @for (card of cards; track card.id) {
          <mat-card class="index-card" [class]="'priority-' + (card.priority || 'medium')">
            <mat-card-header>
              <mat-card-title>{{ card.title }}</mat-card-title>
              <mat-card-subtitle>
                <mat-chip>{{ card.category }}</mat-chip>
              </mat-card-subtitle>
            </mat-card-header>
            <mat-card-content>
              <p>{{ card.content | slice:0:100 }}{{ card.content.length > 100 ? '...' : '' }}</p>
              @if (card.tags && card.tags.length > 0) {
                <div class="tags">
                  @for (tag of card.tags; track tag) {
                    <mat-chip>{{ tag }}</mat-chip>
                  }
                </div>
              }
            </mat-card-content>
            <mat-card-actions>
              @if (authService.isAuthenticated) {
                <button mat-button (click)="router.navigate(['/index-cards', card.id])">Editar</button>
                <button mat-button color="warn" (click)="onDelete(card.id!)">Excluir</button>
              }
            </mat-card-actions>
          </mat-card>
        }
      </div>

      @if (authService.isAuthenticated) {
        <button mat-fab class="fab-add" (click)="router.navigate(['/index-cards/new'])">
          <mat-icon>add</mat-icon>
        </button>
      }
    </div>
  `,
  styles: [`
    .cards-container {
      max-width: 1200px;
      margin: 0 auto;
    }

    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 24px;
    }

    .header h1 {
      font-size: 32px;
      color: #2c1810;
      margin: 0;
      font-weight: 700;
    }

    .cards-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
      gap: 24px;
    }

    .index-card {
      transition: transform 0.3s ease;
      border-left: 4px solid #e0e0e0;
    }

    .index-card.priority-high {
      border-left-color: #f44336;
    }

    .index-card.priority-medium {
      border-left-color: #ff9800;
    }

    .index-card.priority-low {
      border-left-color: #4caf50;
    }

    .index-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 8px 16px rgba(0, 0, 0, 0.2);
    }

    .tags {
      margin-top: 12px;
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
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
  `]
})
export class IndexCardsListComponent implements OnInit {
  cards: IndexCard[] = [];

  constructor(
    private indexCardService: IndexCardService,
    public authService: AuthService,
    private dialogService: DialogService,
    public router: Router
  ) {}

  ngOnInit(): void {
    this.indexCardService.getIndexCards().subscribe(cards => this.cards = cards);
  }

  async onDelete(id: string): Promise<void> {
    const confirmed = await this.dialogService.confirm('Excluir esta ficha?', 'Excluir Ficha');
    if (confirmed) {
      this.indexCardService.deleteIndexCard(id).then(() => {
        this.cards = this.cards.filter(c => c.id !== id);
      });
    }
  }
}
