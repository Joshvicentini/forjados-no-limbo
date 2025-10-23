import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faMapMarkerAlt, faArrowLeft, faEdit, faMap, faUsers, faStar, faEyeSlash, faChevronLeft, faChevronRight } from '@fortawesome/free-solid-svg-icons';
import { LocationService } from '../../services/location.service';
import { AuthService } from '../../services/auth.service';
import { Location } from '../../models/location.model';

@Component({
  selector: 'app-location-detail',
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
      @if (location) {
        <div class="header">
          <div class="header-actions">
            <button mat-button (click)="router.navigate(['/locations'])">
              <fa-icon [icon]="faArrowLeft"></fa-icon>
              <span>Voltar</span>
            </button>
            @if (authService.isAuthenticated) {
              <button mat-raised-button class="btn-edit" (click)="router.navigate(['/locations', location.id, 'edit'])">
                <fa-icon [icon]="faEdit"></fa-icon>
                <span>Editar</span>
              </button>
            }
          </div>
        </div>

        <div class="detail-content">
          <mat-card class="main-card">
            <div class="location-header">
              <div class="title-section">
                <h1>
                  <fa-icon [icon]="faMapMarkerAlt"></fa-icon>
                  {{ location.name }}
                </h1>
                @if (location.type) {
                  <p class="location-type">{{ location.type }}</p>
                }
              </div>

              @if (location.imageUrls && location.imageUrls.length > 0) {
                <div class="carousel-container">
                  <img 
                    [src]="location.imageUrls[currentImageIndex]" 
                    [alt]="location.name"
                    [class.fading]="isTransitioning"
                    class="location-image">
                  
                  @if (location.imageUrls.length > 1) {
                    <button 
                      class="carousel-btn carousel-prev" 
                      (click)="previousImage()">
                      <fa-icon [icon]="faChevronLeft"></fa-icon>
                    </button>
                    <button 
                      class="carousel-btn carousel-next" 
                      (click)="nextImage()">
                      <fa-icon [icon]="faChevronRight"></fa-icon>
                    </button>
                    
                    <div class="carousel-indicators">
                      @for (img of location.imageUrls; track img; let i = $index) {
                        <div 
                          class="indicator" 
                          [class.active]="i === currentImageIndex"
                          (click)="setImage(i)">
                        </div>
                      }
                    </div>
                  }
                </div>
              } @else if (location.mapImageUrl) {
                <img [src]="location.mapImageUrl" [alt]="location.name" class="location-image">
              } @else {
                <div class="placeholder-image">
                  <fa-icon [icon]="faMap" class="placeholder-icon"></fa-icon>
                </div>
              }
            </div>

            @if (location.description) {
              <mat-card-content>
                <h2>Descrição</h2>
                <p class="description">{{ location.description }}</p>
              </mat-card-content>
            }

            @if (location.notableFeatures && location.notableFeatures.length > 0) {
              <mat-card-content>
                <h2>
                  <fa-icon [icon]="faStar"></fa-icon>
                  Características Notáveis
                </h2>
                <div class="features-list">
                  @for (feature of location.notableFeatures; track feature) {
                    <mat-chip class="feature-chip">{{ feature }}</mat-chip>
                  }
                </div>
              </mat-card-content>
            }

            @if (location.inhabitants && location.inhabitants.length > 0) {
              <mat-card-content>
                <h2>
                  <fa-icon [icon]="faUsers"></fa-icon>
                  Habitantes
                </h2>
                <div class="inhabitants-list">
                  @for (inhabitant of location.inhabitants; track inhabitant) {
                    <mat-chip class="inhabitant-chip">{{ inhabitant }}</mat-chip>
                  }
                </div>
              </mat-card-content>
            }

            @if (location.secrets && location.secrets.length > 0) {
              <mat-card-content>
                <h2>
                  <fa-icon [icon]="faEyeSlash"></fa-icon>
                  Segredos
                </h2>
                <div class="secrets-list">
                  @for (secret of location.secrets; track secret) {
                    <div class="secret-item">
                      <fa-icon [icon]="faEyeSlash" class="secret-icon"></fa-icon>
                      <p>{{ secret }}</p>
                    </div>
                  }
                </div>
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

    .location-header {
      padding: 24px 24px 0;
    }

    .title-section {
      margin-bottom: 24px;
    }

    .title-section h1 {
      font-size: 36px;
      font-weight: 700;
      color: var(--dnd-text-primary);
      margin: 0 0 8px 0;
      display: flex;
      align-items: center;
      gap: 16px;
    }

    .title-section h1 fa-icon {
      color: var(--dnd-accent);
    }

    .location-type {
      font-size: 18px;
      color: var(--dnd-text-secondary);
      margin: 0;
      font-style: italic;
    }

    .carousel-container {
      position: relative;
      width: 100%;
      height: 400px;
      border-radius: 8px;
      overflow: hidden;
      margin-bottom: 24px;
    }

    .location-image {
      width: 100%;
      height: 400px;
      object-fit: cover;
      border-radius: 8px;
      margin-bottom: 24px;
      transition: opacity 0.3s ease;
      opacity: 1;
    }

    .carousel-container .location-image {
      margin-bottom: 0;
    }

    .location-image.fading {
      opacity: 0;
    }

    .carousel-btn {
      position: absolute;
      top: 50%;
      transform: translateY(-50%);
      background: rgba(0, 0, 0, 0.6);
      border: none;
      color: white;
      width: 48px;
      height: 48px;
      border-radius: 50%;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.3s ease;
      z-index: 2;
    }

    .carousel-btn:hover {
      background: rgba(197, 49, 49, 0.9);
      transform: translateY(-50%) scale(1.1);
    }

    .carousel-prev {
      left: 16px;
    }

    .carousel-next {
      right: 16px;
    }

    .carousel-indicators {
      position: absolute;
      bottom: 16px;
      left: 50%;
      transform: translateX(-50%);
      display: flex;
      gap: 12px;
      z-index: 2;
    }

    .indicator {
      width: 10px;
      height: 10px;
      border-radius: 50%;
      background: rgba(255, 255, 255, 0.5);
      cursor: pointer;
      transition: all 0.3s ease;
    }

    .indicator:hover {
      background: rgba(255, 255, 255, 0.8);
      transform: scale(1.3);
    }

    .indicator.active {
      background: var(--dnd-accent);
      width: 32px;
      border-radius: 5px;
    }

    .placeholder-image {
      width: 100%;
      height: 400px;
      background: linear-gradient(135deg, var(--dnd-surface), var(--dnd-card-bg));
      border-radius: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-bottom: 24px;
    }

    .placeholder-icon {
      font-size: 120px;
      color: var(--dnd-text-secondary);
      opacity: 0.3;
    }

    mat-card-content {
      padding: 24px;
      border-top: 1px solid var(--dnd-border);
    }

    mat-card-content:first-of-type {
      border-top: none;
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

    .description {
      color: var(--dnd-text-secondary);
      line-height: 1.8;
      font-size: 16px;
      margin: 0;
    }

    .features-list,
    .inhabitants-list {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
    }

    .feature-chip,
    .inhabitant-chip {
      background-color: var(--dnd-surface) !important;
      color: var(--dnd-text-primary) !important;
      border: 1px solid var(--dnd-border) !important;
      font-size: 14px;
    }

    .secrets-list {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .secret-item {
      display: flex;
      align-items: start;
      gap: 12px;
      padding: 16px;
      background: var(--dnd-surface);
      border-radius: 8px;
      border-left: 3px solid var(--dnd-accent);
    }

    .secret-icon {
      color: var(--dnd-accent);
      margin-top: 4px;
      font-size: 18px;
    }

    .secret-item p {
      margin: 0;
      color: var(--dnd-text-secondary);
      line-height: 1.6;
      flex: 1;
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
export class LocationDetailComponent implements OnInit {
  location: Location | null = null;
  currentImageIndex = 0;
  isTransitioning = false;

  faMapMarkerAlt = faMapMarkerAlt;
  faArrowLeft = faArrowLeft;
  faEdit = faEdit;
  faMap = faMap;
  faUsers = faUsers;
  faStar = faStar;
  faEyeSlash = faEyeSlash;
  faChevronLeft = faChevronLeft;
  faChevronRight = faChevronRight;

  constructor(
    private route: ActivatedRoute,
    public router: Router,
    private locationService: LocationService,
    public authService: AuthService
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.locationService.getLocation(id).subscribe(loc => {
        this.location = loc || null;
      });
    }
  }

  nextImage(): void {
    if (!this.location?.imageUrls || this.isTransitioning) return;
    
    this.isTransitioning = true;
    setTimeout(() => {
      this.currentImageIndex = (this.currentImageIndex + 1) % this.location!.imageUrls!.length;
      setTimeout(() => {
        this.isTransitioning = false;
      }, 150);
    }, 150);
  }

  previousImage(): void {
    if (!this.location?.imageUrls || this.isTransitioning) return;
    
    this.isTransitioning = true;
    setTimeout(() => {
      const total = this.location!.imageUrls!.length;
      this.currentImageIndex = this.currentImageIndex === 0 ? total - 1 : this.currentImageIndex - 1;
      setTimeout(() => {
        this.isTransitioning = false;
      }, 150);
    }, 150);
  }

  setImage(index: number): void {
    if (this.isTransitioning || this.currentImageIndex === index) return;
    
    this.isTransitioning = true;
    setTimeout(() => {
      this.currentImageIndex = index;
      setTimeout(() => {
        this.isTransitioning = false;
      }, 150);
    }, 150);
  }
}
