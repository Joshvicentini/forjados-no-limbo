import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faMapMarkerAlt, faPlus, faEye, faEdit, faTrash, faMap, faChevronLeft, faChevronRight } from '@fortawesome/free-solid-svg-icons';
import { LocationService } from '../../services/location.service';
import { AuthService } from '../../services/auth.service';
import { DialogService } from '../../services/dialog.service';
import { Location } from '../../models/location.model';

@Component({
  selector: 'app-locations-list',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatCardModule,
    MatButtonModule,
    FontAwesomeModule
  ],
  template: `
    <div class="locations-container">
      <div class="header">
        <h1><fa-icon [icon]="faMapMarkerAlt"></fa-icon> Localizações</h1>
      </div>

      <div class="locations-grid">
        @for (location of locations; track location.id; let i = $index) {
          <mat-card class="location-card">
            <div class="card-clickable" (click)="router.navigate(['/locations', location.id])">
              @if (location.imageUrls && location.imageUrls.length > 0) {
                <div class="carousel-container">
                  <img 
                    mat-card-image 
                    [src]="location.imageUrls[currentImageIndex[i] || 0]" 
                    [alt]="location.name"
                    [class.fading]="isTransitioning[i]">
                  
                  @if (location.imageUrls.length > 1) {
                    <button 
                      class="carousel-btn carousel-prev" 
                      (click)="previousImage(i, location.imageUrls.length); $event.stopPropagation()">
                      <fa-icon [icon]="faChevronLeft"></fa-icon>
                    </button>
                    <button 
                      class="carousel-btn carousel-next" 
                      (click)="nextImage(i, location.imageUrls.length); $event.stopPropagation()">
                      <fa-icon [icon]="faChevronRight"></fa-icon>
                    </button>
                    
                    <div class="carousel-indicators">
                      @for (img of location.imageUrls; track img; let imgIndex = $index) {
                        <div 
                          class="indicator" 
                          [class.active]="imgIndex === (currentImageIndex[i] || 0)"
                          (click)="setImage(i, imgIndex); $event.stopPropagation()">
                        </div>
                      }
                    </div>
                  }
                </div>
              } @else {
                <div class="placeholder-image">
                  <fa-icon [icon]="faMap" class="placeholder-icon"></fa-icon>
                </div>
              }
              <mat-card-header>
                <mat-card-title>{{ location.name }}</mat-card-title>
                @if (location.type) {
                  <mat-card-subtitle>{{ location.type }}</mat-card-subtitle>
                }
              </mat-card-header>
              <mat-card-content>
                @if (location.description) {
                  <p>{{ location.description | slice:0:150 }}...</p>
                }
              </mat-card-content>
            </div>
            <mat-card-actions>
              @if (authService.isAuthenticated) {
                <button mat-button (click)="router.navigate(['/locations', location.id, 'edit']); $event.stopPropagation()">
                  <fa-icon [icon]="faEdit"></fa-icon>
                  <span>Editar</span>
                </button>
                <button mat-button color="warn" (click)="onDelete(location.id!); $event.stopPropagation()">
                  <fa-icon [icon]="faTrash"></fa-icon>
                  <span>Excluir</span>
                </button>
              } @else {
                <button mat-button class="btn-view" (click)="router.navigate(['/locations', location.id])">
                  <fa-icon [icon]="faEye"></fa-icon>
                  <span>Ver Detalhes</span>
                </button>
              }
            </mat-card-actions>
          </mat-card>
        }
      </div>

      @if (authService.isAuthenticated) {
        <button mat-fab class="fab-add" (click)="router.navigate(['/locations/new'])">
          <fa-icon [icon]="faPlus"></fa-icon>
        </button>
      }
    </div>
  `,
  styles: [`
    .locations-container {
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

    .locations-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: 24px;
    }

    .location-card {
      transition: transform 0.3s ease;
    }

    .location-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.4);
      border-color: var(--dnd-accent);
    }

    .card-clickable {
      cursor: pointer;
    }

    .carousel-container {
      position: relative;
      height: 200px;
      overflow: hidden;
    }

    .carousel-container img {
      height: 200px;
      width: 100%;
      object-fit: cover;
      transition: opacity 0.3s ease;
      opacity: 1;
    }

    .carousel-container img.fading {
      opacity: 0;
    }

    .carousel-btn {
      position: absolute;
      top: 50%;
      transform: translateY(-50%);
      background: rgba(0, 0, 0, 0.6);
      border: none;
      color: white;
      width: 40px;
      height: 40px;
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
      left: 8px;
    }

    .carousel-next {
      right: 8px;
    }

    .carousel-indicators {
      position: absolute;
      bottom: 12px;
      left: 50%;
      transform: translateX(-50%);
      display: flex;
      gap: 8px;
      z-index: 2;
    }

    .indicator {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: rgba(255, 255, 255, 0.5);
      cursor: pointer;
      transition: all 0.3s ease;
    }

    .indicator:hover {
      background: rgba(255, 255, 255, 0.8);
      transform: scale(1.2);
    }

    .indicator.active {
      background: var(--dnd-accent);
      width: 24px;
      border-radius: 4px;
    }

    .placeholder-image {
      height: 200px;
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
      color: var(--dnd-text-secondary);
    }

    mat-card-content p {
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
  `]
})
export class LocationsListComponent implements OnInit {
  locations: Location[] = [];
  currentImageIndex: { [key: number]: number } = {};
  isTransitioning: { [key: number]: boolean } = {};

  faMapMarkerAlt = faMapMarkerAlt;
  faPlus = faPlus;
  faEye = faEye;
  faEdit = faEdit;
  faTrash = faTrash;
  faMap = faMap;
  faChevronLeft = faChevronLeft;
  faChevronRight = faChevronRight;

  constructor(
    private locationService: LocationService,
    public authService: AuthService,
    public router: Router,
    private dialogService: DialogService
  ) {}

  ngOnInit(): void {
    this.locationService.getLocations().subscribe(locs => this.locations = locs);
  }

  nextImage(locationIndex: number, totalImages: number): void {
    if (this.isTransitioning[locationIndex]) return;
    
    this.isTransitioning[locationIndex] = true;
    setTimeout(() => {
      const current = this.currentImageIndex[locationIndex] || 0;
      this.currentImageIndex[locationIndex] = (current + 1) % totalImages;
      setTimeout(() => {
        this.isTransitioning[locationIndex] = false;
      }, 150);
    }, 150);
  }

  previousImage(locationIndex: number, totalImages: number): void {
    if (this.isTransitioning[locationIndex]) return;
    
    this.isTransitioning[locationIndex] = true;
    setTimeout(() => {
      const current = this.currentImageIndex[locationIndex] || 0;
      this.currentImageIndex[locationIndex] = current === 0 ? totalImages - 1 : current - 1;
      setTimeout(() => {
        this.isTransitioning[locationIndex] = false;
      }, 150);
    }, 150);
  }

  setImage(locationIndex: number, imageIndex: number): void {
    if (this.isTransitioning[locationIndex] || this.currentImageIndex[locationIndex] === imageIndex) return;
    
    this.isTransitioning[locationIndex] = true;
    setTimeout(() => {
      this.currentImageIndex[locationIndex] = imageIndex;
      setTimeout(() => {
        this.isTransitioning[locationIndex] = false;
      }, 150);
    }, 150);
  }

  async onDelete(id: string): Promise<void> {
    const confirmed = await this.dialogService.confirm('Excluir esta localização?', 'Excluir Localização');
    if (confirmed) {
      this.locationService.deleteLocation(id).then(() => {
        this.locations = this.locations.filter(l => l.id !== id);
      });
    }
  }
}
