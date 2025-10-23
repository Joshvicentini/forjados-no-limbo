import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faBook, faPlus, faEdit, faTrash, faFileAlt } from '@fortawesome/free-solid-svg-icons';
import { ChapterService } from '../../services/chapter.service';
import { DialogService } from '../../services/dialog.service';
import { AuthService } from '../../services/auth.service';
import { Chapter } from '../../models/chapter.model';

@Component({
  selector: 'app-chapters-list',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatCardModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    FontAwesomeModule
  ],
  template: `
    <div class="chapters-container">
      <div class="header">
        <h1><fa-icon [icon]="faBook"></fa-icon> Capítulos</h1>
      </div>

      @if (loading) {
        <div class="loading">
          <mat-spinner></mat-spinner>
        </div>
      } @else if (chapters.length === 0) {
        <mat-card class="empty-state">
          <mat-card-content>
            <fa-icon [icon]="faBook" class="empty-icon"></fa-icon>
            <p>Nenhum capítulo ainda. Comece sua aventura criando o primeiro capítulo!</p>
            @if (authService.isAuthenticated) {
              <button mat-raised-button color="primary" (click)="onAddChapter()">
                Criar Primeiro Capítulo
              </button>
            }
          </mat-card-content>
        </mat-card>
      } @else {
        <div class="chapters-grid">
          @for (chapter of chapters; track chapter.id) {
            <mat-card class="chapter-card" (click)="onViewChapter(chapter.id!)">
              <mat-card-header>
                <fa-icon [icon]="faFileAlt" class="chapter-icon"></fa-icon>
                <mat-card-title>Capítulo {{ chapter.order }}: {{ chapter.title }}</mat-card-title>
              </mat-card-header>
              <mat-card-content>
                @if (chapter.description) {
                  <p>{{ chapter.description }}</p>
                }
                <div class="chapter-meta">
                  <span>{{ chapter.contentBlocks?.length || 0 }} blocos de conteúdo</span>
                </div>
              </mat-card-content>
              @if (authService.isAuthenticated) {
                <mat-card-actions>
                  <button mat-button (click)="onEditChapter(chapter.id!, $event)">
                    <fa-icon [icon]="faEdit"></fa-icon>
                    <span>Editar</span>
                  </button>
                  <button mat-button color="warn" (click)="onDeleteChapter(chapter.id!, $event)">
                    <fa-icon [icon]="faTrash"></fa-icon>
                    <span>Excluir</span>
                  </button>
                </mat-card-actions>
              }
            </mat-card>
          }
        </div>
      }

      @if (authService.isAuthenticated) {
        <button mat-fab class="fab-add" (click)="onAddChapter()">
          <fa-icon [icon]="faPlus"></fa-icon>
        </button>
      }
    </div>
  `,
  styles: [`
    .chapters-container {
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

    .loading {
      display: flex;
      justify-content: center;
      padding: 48px;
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

    .empty-state {
      text-align: center;
      padding: 64px 24px;
    }

    .empty-icon {
      font-size: 64px;
      color: var(--dnd-accent);
      margin-bottom: 24px;
    }

    .empty-state p {
      font-size: 18px;
      color: var(--dnd-text-secondary);
      margin-bottom: 24px;
    }

    .chapters-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
      gap: 24px;
    }

    .chapter-card {
      cursor: pointer;
      transition: all 0.3s ease;
      position: relative;
    }

    .chapter-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.4);
      border-color: var(--dnd-accent);
    }

    .chapter-icon {
      color: var(--dnd-accent);
      font-size: 24px;
      margin-right: 12px;
    }

    mat-card-header {
      display: flex;
      align-items: center;
      margin-bottom: 16px;
    }

    mat-card-title {
      font-size: 18px;
      color: var(--dnd-text-primary);
      font-weight: 600;
    }

    mat-card-content p {
      color: var(--dnd-text-secondary);
      margin-bottom: 12px;
    }

    .chapter-meta {
      margin-top: 12px;
      padding-top: 12px;
      border-top: 1px solid var(--dnd-border);
      font-size: 14px;
      color: var(--dnd-text-secondary);
    }

    mat-card-actions button {
      display: flex;
      align-items: center;
      gap: 6px;
    }
  `]
})
export class ChaptersListComponent implements OnInit {
  chapters: Chapter[] = [];
  loading = false;

  faBook = faBook;
  faPlus = faPlus;
  faEdit = faEdit;
  faTrash = faTrash;
  faFileAlt = faFileAlt;

  constructor(
    private chapterService: ChapterService,
    private dialogService: DialogService,
    public authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadChapters();
  }

  loadChapters(): void {
    this.loading = true;
    this.chapterService.getChapters().subscribe({
      next: (chapters) => {
        this.chapters = chapters;
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading chapters:', error);
        this.loading = false;
      }
    });
  }

  onViewChapter(id: string): void {
    if (this.authService.isAuthenticated) {
      // Usuário autenticado: vai para edição
      this.router.navigate(['/chapters', id]);
    } else {
      // Usuário não autenticado: vai para visualização
      this.router.navigate(['/chapters', id, 'view']);
    }
  }

  onAddChapter(): void {
    this.router.navigate(['/chapters/new']);
  }

  onEditChapter(id: string, event: Event): void {
    event.stopPropagation();
    this.router.navigate(['/chapters', id]);
  }

  async onDeleteChapter(id: string, event: Event): Promise<void> {
    event.stopPropagation();
    const confirmed = await this.dialogService.confirm(
      'Tem certeza que deseja excluir este capítulo?',
      'Excluir Capítulo'
    );
    
    if (confirmed) {
      await this.chapterService.deleteChapter(id);
      this.loadChapters();
    }
  }
}
