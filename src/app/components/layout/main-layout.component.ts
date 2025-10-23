import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { FormsModule } from '@angular/forms';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import {
  faBook,
  faUsers,
  faMapMarkerAlt,
  faStickyNote,
  faTable,
  faSearch,
  faBars,
  faUserCircle,
  faShieldAlt,
  faSignOutAlt,
  faSignInAlt,
} from '@fortawesome/free-solid-svg-icons';
import { AuthService } from '../../services/auth.service';
import { SearchService, SearchResult } from '../../services/search.service';
import { Observable, Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    MatToolbarModule,
    MatSidenavModule,
    MatListModule,
    MatButtonModule,
    MatMenuModule,
    MatFormFieldModule,
    MatInputModule,
    FontAwesomeModule,
  ],
  template: `
    <mat-sidenav-container class="sidenav-container">
      <mat-sidenav #sidenav mode="over" class="sidenav">
        <div class="sidenav-header">
          <h2>Forjados no Limbo</h2>
        </div>

        <mat-nav-list>
          <a mat-list-item routerLink="/chapters" routerLinkActive="active-link" class="nav-item">
            <fa-icon [icon]="faBook" class="nav-icon"></fa-icon>
            <span class="nav-label">Capítulos</span>
          </a>

          <a mat-list-item routerLink="/characters" routerLinkActive="active-link" class="nav-item">
            <fa-icon [icon]="faUsers" class="nav-icon"></fa-icon>
            <span class="nav-label">Heróis e NPCs</span>
          </a>

          <a mat-list-item routerLink="/locations" routerLinkActive="active-link" class="nav-item">
            <fa-icon [icon]="faMapMarkerAlt" class="nav-icon"></fa-icon>
            <span class="nav-label">Localizações</span>
          </a>

          <a
            mat-list-item
            routerLink="/index-cards"
            routerLinkActive="active-link"
            class="nav-item"
          >
            <fa-icon [icon]="faStickyNote" class="nav-icon"></fa-icon>
            <span class="nav-label">Fichas</span>
          </a>

          <a
            mat-list-item
            routerLink="/data-tables"
            routerLinkActive="active-link"
            class="nav-item"
          >
            <fa-icon [icon]="faTable" class="nav-icon"></fa-icon>
            <span class="nav-label">Tabelas de Dados</span>
          </a>
        </mat-nav-list>

        <div class="sidenav-footer">
          <div class="decorative-border"></div>
        </div>
      </mat-sidenav>

      <mat-sidenav-content>
        <mat-toolbar class="toolbar">
          <button mat-icon-button (click)="sidenav.toggle()">
            <fa-icon [icon]="faBars"></fa-icon>
          </button>

          <span class="spacer"></span>

          <div class="search-wrapper">
            <fa-icon [icon]="faSearch" class="search-icon"></fa-icon>
            <input
              class="search-input"
              placeholder="Buscar..."
              [(ngModel)]="searchTerm"
              (ngModelChange)="onSearchTermChange($event)"
              (keyup.enter)="onSearch()"
            />
          </div>

          @if (isAuthenticated$ | async) {
            <button mat-icon-button [matMenuTriggerFor]="adminMenu">
              <fa-icon [icon]="faUserCircle" size="lg"></fa-icon>
            </button>
            <mat-menu #adminMenu="matMenu">
              <button mat-menu-item disabled>
                <fa-icon [icon]="faShieldAlt" class="menu-icon"></fa-icon>
                <span>Modo Admin</span>
              </button>
              <button mat-menu-item (click)="onLogout()">
                <fa-icon [icon]="faSignOutAlt" class="menu-icon"></fa-icon>
                <span>Sair</span>
              </button>
            </mat-menu>
          } @else {
            <button mat-button (click)="onLogin()" class="login-button">
              <fa-icon [icon]="faSignInAlt"></fa-icon>
              <span class="login-text">Entrar</span>
            </button>
          }
        </mat-toolbar>

        <div class="content">
          <router-outlet></router-outlet>
        </div>
      </mat-sidenav-content>
    </mat-sidenav-container>
  `,
  styles: [
    `
      .sidenav-container {
        height: 100vh;
        background-color: var(--dnd-dark-bg);
      }

      .sidenav {
        width: 280px;
        background: var(--dnd-surface);
        color: var(--dnd-text-primary);
        border-right: 1px solid var(--dnd-border);
      }

      .sidenav-header {
        padding: 24px 16px;
        background: var(--dnd-card-bg);
        border-bottom: 1px solid var(--dnd-border);
      }

      .sidenav-header h2 {
        margin: 0;
        font-size: 24px;
        font-weight: 700;
        color: #c53131 !important;
        text-align: center;
      }

      .sidenav-footer {
        position: absolute;
        bottom: 0;
        left: 0;
        right: 0;
        padding: 16px;
      }

      .decorative-border {
        height: 2px;
        background: linear-gradient(90deg, transparent, var(--dnd-accent), transparent);
      }

      mat-nav-list {
        padding-top: 16px;
      }

      .nav-item {
        color: var(--dnd-text-primary) !important;
        margin: 4px 8px;
        border-radius: 6px;
        transition: all 0.2s ease;
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 12px 16px !important;
        height: auto !important;
      }

      .nav-item:hover {
        background-color: rgba(197, 49, 49, 0.1);
        color: var(--dnd-text-primary) !important;
      }

      .active-link {
        background-color: rgba(197, 49, 49, 0.15) !important;
        border-left: 3px solid var(--dnd-accent);
      }

      .active-link .nav-icon,
      .active-link .nav-label {
        color: white !important;
      }

      .nav-icon {
        width: 20px;
        color: var(--dnd-accent) !important;
        flex-shrink: 0;
        margin-right: 12px;
      }

      .nav-label {
        color: white !important;
        font-size: 14px;
        font-weight: 500;
      }

      .toolbar {
        background: var(--dnd-surface);
        color: var(--dnd-text-primary);
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
        position: sticky;
        top: 0;
        z-index: 10;
        border-bottom: 1px solid var(--dnd-border);
      }

      .spacer {
        flex: 1 1 auto;
      }

      .search-wrapper {
        display: flex;
        align-items: center;
        background-color: rgba(255, 255, 255, 0.05);
        border: 1px solid var(--dnd-border);
        border-radius: 6px;
        padding: 8px 16px;
        width: 300px;
        margin: 0 16px;
        transition: all 0.2s ease;
      }

      .search-wrapper:focus-within {
        background-color: rgba(255, 255, 255, 0.08);
        border-color: var(--dnd-accent);
      }

      .search-icon {
        color: var(--dnd-text-secondary);
        margin-right: 12px;
      }

      .search-input {
        background: transparent;
        border: none;
        outline: none;
        color: var(--dnd-text-primary);
        flex: 1;
        font-size: 14px;
      }

      .search-input::placeholder {
        color: var(--dnd-text-secondary);
      }

      .menu-icon {
        margin-right: 8px;
      }

      .login-button {
        color: white !important;
      }

      .login-text {
        margin-left: 8px;
      }

      @media (max-width: 768px) {
        .login-text {
          display: none;
        }
      }

      .content {
        padding: 24px;
        min-height: calc(100vh - 64px);
        background-color: var(--dnd-dark-bg);
      }
    `,
  ],
})
export class MainLayoutComponent implements OnInit {
  searchTerm = '';
  isAuthenticated$: Observable<boolean>;
  private searchTermSubject = new Subject<string>();

  // Font Awesome icons
  faBook = faBook;
  faUsers = faUsers;
  faMapMarkerAlt = faMapMarkerAlt;
  faStickyNote = faStickyNote;
  faTable = faTable;
  faSearch = faSearch;
  faBars = faBars;
  faUserCircle = faUserCircle;
  faShieldAlt = faShieldAlt;
  faSignOutAlt = faSignOutAlt;
  faSignInAlt = faSignInAlt;

  constructor(
    private authService: AuthService,
    private searchService: SearchService,
    private router: Router,
  ) {
    this.isAuthenticated$ = new Observable((observer) => {
      this.authService.user$.subscribe((user) => {
        observer.next(!!user);
      });
    });
  }

  ngOnInit(): void {
    this.searchTermSubject.pipe(debounceTime(500), distinctUntilChanged()).subscribe((term) => {
      if (term && term.trim()) {
        this.router.navigate(['/search'], { queryParams: { q: term } });
      }
    });
  }

  onSearchTermChange(term: string): void {
    this.searchTermSubject.next(term);
  }

  onSearch(): void {
    if (this.searchTerm.trim()) {
      this.router.navigate(['/search'], { queryParams: { q: this.searchTerm } });
    }
  }

  onLogin(): void {
    this.router.navigate(['/login']);
  }

  async onLogout(): Promise<void> {
    await this.authService.logout();
    this.router.navigate(['/']);
  }
}
