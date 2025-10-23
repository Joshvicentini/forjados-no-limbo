import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { 
  faBook, 
  faUsers, 
  faMapMarkerAlt, 
  faStickyNote, 
  faTable,
  faDiceD20
} from '@fortawesome/free-solid-svg-icons';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterModule, MatCardModule, MatButtonModule, FontAwesomeModule],
  template: `
    <div class="home-container">
      <div class="hero">
        <fa-icon [icon]="faDiceD20" class="hero-icon"></fa-icon>
        <h1>Bem-vindo(a) a Forjados no Limbo</h1>
        <p>Relembre o que rolou, personagens, localizações e detalhes que podem ter passado despercebidos...</p>
      </div>

      <div class="features-grid">
        <mat-card class="feature-card" routerLink="/chapters">
          <fa-icon [icon]="faBook" class="card-icon"></fa-icon>
          <h2>Capítulos</h2>
          <p>Anteriormente em...</p>
        </mat-card>

        <mat-card class="feature-card" routerLink="/characters">
          <fa-icon [icon]="faUsers" class="card-icon"></fa-icon>
          <h2>Personagens</h2>
          <p>Quem são nossos heróis e aqueles que os encontraram</p>
        </mat-card>

        <mat-card class="feature-card" routerLink="/locations">
          <fa-icon [icon]="faMapMarkerAlt" class="card-icon"></fa-icon>
          <h2>Localizações</h2>
          <p>Depois de tantos portais... por onde passei mesmo?</p>
        </mat-card>

        <mat-card class="feature-card" routerLink="/index-cards">
          <fa-icon [icon]="faStickyNote" class="card-icon"></fa-icon>
          <h2>Post-it</h2>
          <p>Bom anotar alguns detalhes</p>
        </mat-card>

        <mat-card class="feature-card" routerLink="/data-tables">
          <fa-icon [icon]="faTable" class="card-icon"></fa-icon>
          <h2>Referências</h2>
          <p>Algumas tabelas para espiar rapidamente</p>
        </mat-card>
      </div>
    </div>
  `,
  styles: [`
    .home-container {
      max-width: 1200px;
      margin: 0 auto;
    }

    .hero {
      text-align: center;
      padding: 64px 24px;
      background: var(--dnd-card-bg);
      color: var(--dnd-text-primary);
      border-radius: 12px;
      margin-bottom: 48px;
      border: 1px solid var(--dnd-border);
      position: relative;
      overflow: hidden;
    }

    .hero::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 4px;
      background: linear-gradient(90deg, var(--dnd-accent), var(--dnd-gold), var(--dnd-accent));
    }

    .hero-icon {
      font-size: 72px;
      color: var(--dnd-accent);
      margin-bottom: 24px;
      opacity: 0.9;
    }

    .hero h1 {
      font-size: 42px;
      margin: 0 0 16px 0;
      color: var(--dnd-text-primary);
      font-weight: 700;
    }

    .hero p {
      font-size: 20px;
      margin: 0;
      color: var(--dnd-text-secondary);
    }

    .features-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 24px;
      margin-bottom: 48px;
    }

    .feature-card {
      text-align: center;
      padding: 32px 24px;
      cursor: pointer;
      transition: all 0.3s ease;
      background: var(--dnd-card-bg);
      border: 1px solid var(--dnd-border);
      position: relative;
      overflow: hidden;
    }

    .feature-card::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 3px;
      background: var(--dnd-accent);
      transform: scaleX(0);
      transition: transform 0.3s ease;
    }

    .feature-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.4);
      border-color: var(--dnd-accent);
    }

    .feature-card:hover::before {
      transform: scaleX(1);
    }

    .card-icon {
      font-size: 48px;
      color: var(--dnd-accent);
      margin-bottom: 20px;
      transition: transform 0.3s ease;
    }

    .feature-card:hover .card-icon {
      transform: scale(1.1);
    }

    .feature-card h2 {
      font-size: 24px;
      color: var(--dnd-text-primary);
      margin: 0 0 12px 0;
      font-weight: 600;
    }

    .feature-card p {
      color: var(--dnd-text-secondary);
      margin: 0;
      line-height: 1.6;
    }
  `]
})
export class HomeComponent {
  faBook = faBook;
  faUsers = faUsers;
  faMapMarkerAlt = faMapMarkerAlt;
  faStickyNote = faStickyNote;
  faTable = faTable;
  faDiceD20 = faDiceD20;
}
