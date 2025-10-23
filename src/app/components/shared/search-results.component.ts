import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatListModule } from '@angular/material/list';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import {
  faBook,
  faUsers,
  faMapMarkerAlt,
  faFileAlt,
  faSearch,
} from '@fortawesome/free-solid-svg-icons';
import { SearchService, SearchResult } from '../../services/search.service';

@Component({
  selector: 'app-search-results',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatListModule,
    MatProgressSpinnerModule,
    FontAwesomeModule,
  ],
  template: `
    <div class="search-container">
      <h1><fa-icon [icon]="faSearch"></fa-icon> Resultados</h1>
      @if (searchTerm) {
        <p class="search-query">Procurando por: "{{ searchTerm }}"</p>
      }

      @if (loading) {
        <div class="loading">
          <mat-spinner></mat-spinner>
        </div>
      } @else if (results.length === 0 && searchTerm) {
        <mat-card class="empty-state">
          <fa-icon [icon]="faSearch" class="empty-icon"></fa-icon>
          <p>Nenhum resultado encontrado para "{{ searchTerm }}"</p>
        </mat-card>
      } @else if (results.length > 0) {
        <mat-card>
          <mat-card-content>
            <p class="results-count">Encontrados {{ results.length }} resultados</p>
            <mat-list>
              @for (result of results; track result.id) {
                <mat-list-item (click)="navigateToResult(result)">
                  <div matListItemIcon class="result-icon">
                    @switch (result.type) {
                      @case ('chapter') {
                        <fa-icon [icon]="faBook"></fa-icon>
                      }
                      @case ('character') {
                        <fa-icon [icon]="faUsers"></fa-icon>
                      }
                      @case ('location') {
                        <fa-icon [icon]="faMapMarkerAlt"></fa-icon>
                      }
                      @case ('indexCard') {
                        <fa-icon [icon]="faFileAlt"></fa-icon>
                      }
                      @default {
                        <fa-icon [icon]="faSearch"></fa-icon>
                      }
                    }
                  </div>
                  <div class="result-content">
                    <div class="result-title">{{ result.title }}</div>
                    @if (result.description) {
                      <div class="result-description">{{ result.description }}</div>
                    }
                  </div>
                </mat-list-item>
              }
            </mat-list>
          </mat-card-content>
        </mat-card>
      }
    </div>
  `,
  styles: [
    `
      .search-container {
        max-width: 900px;
        margin: 0 auto;
      }

      .search-container fa-icon {
        color: var(--dnd-accent);
      }

      h1 {
        font-size: 32px;
        color: var(--dnd-accent);
        margin-bottom: 8px;
        display: flex;
        align-items: center;
        gap: 12px;
        font-weight: 700;
      }

      .search-query {
        color: var(--dnd-text-secondary);
        font-size: 16px;
        margin-bottom: 24px;
      }

      .loading {
        display: flex;
        justify-content: center;
        padding: 48px;
      }

      .empty-state {
        text-align: center;
        padding: 48px;
      }

      .empty-icon {
        font-size: 64px;
        color: var(--dnd-text-secondary);
        opacity: 0.3;
        margin-bottom: 16px;
      }

      .empty-state p {
        color: var(--dnd-text-secondary);
      }

      .results-count {
        font-weight: 500;
        color: var(--dnd-text-primary);
        margin-bottom: 16px;
      }

      mat-list-item {
        --mat-list-list-item-leading-icon-start-space: 0;
        --mat-list-list-item-leading-icon-end-space: 0;
        cursor: pointer;
        transition: background-color 0.3s ease;
        border-radius: 4px;
        margin-bottom: 8px;
        padding: 16px !important;
        display: flex !important;
        align-items: center !important;
        gap: 16px;
      }

      mat-list-item:hover {
        background-color: rgba(197, 49, 49, 0.1);
      }

      .result-icon {
        flex-shrink: 0;
        width: 40px;
        height: 40px;
        display: flex;
        align-items: center;
        justify-content: center;
        background-color: var(--dnd-surface);
        border-radius: 8px;
      }

      .result-icon fa-icon {
        font-size: 20px;
        color: var(--dnd-accent);
      }

      .result-content {
        flex: 1;
        min-width: 0;
      }

      .result-title {
        color: var(--dnd-text-primary);
        font-weight: 600;
        font-size: 16px;
        margin-bottom: 4px;
      }

      .result-description {
        color: var(--dnd-text-secondary);
        font-size: 14px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .result-type {
        flex-shrink: 0;
        background-color: var(--dnd-accent);
        color: white;
        padding: 6px 16px;
        border-radius: 16px;
        font-size: 12px;
        font-weight: 600;
        text-transform: uppercase;
        display: flex;
        align-items: center;
      }
    `,
  ],
})
export class SearchResultsComponent implements OnInit {
  searchTerm = '';
  results: SearchResult[] = [];
  loading = false;

  faBook = faBook;
  faUsers = faUsers;
  faMapMarkerAlt = faMapMarkerAlt;
  faFileAlt = faFileAlt;
  faSearch = faSearch;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private searchService: SearchService,
  ) {}

  ngOnInit(): void {
    this.route.queryParams.subscribe((params) => {
      this.searchTerm = params['q'] || '';
      if (this.searchTerm) {
        this.performSearch();
      }
    });
  }

  performSearch(): void {
    this.loading = true;
    this.searchService.search(this.searchTerm).subscribe({
      next: (results) => {
        this.results = results;
        this.loading = false;
      },
      error: (error) => {
        console.error('Search error:', error);
        this.loading = false;
      },
    });
  }

  navigateToResult(result: SearchResult): void {
    const routes: { [key: string]: string } = {
      chapter: '/chapters',
      character: '/characters',
      location: '/locations',
      indexCard: '/index-cards',
    };
    const basePath = routes[result.type] || '/';
    this.router.navigate([basePath, result.id]);
  }

  getTypeLabel(type: string): string {
    const labels: { [key: string]: string } = {
      chapter: 'Capítulo',
      character: 'Personagem',
      location: 'Localização',
      indexCard: 'Ficha',
    };
    return labels[type] || type;
  }
}
