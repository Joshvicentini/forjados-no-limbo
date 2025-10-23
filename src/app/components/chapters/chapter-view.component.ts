import { Component, OnInit, ViewChildren, QueryList, ElementRef, AfterViewInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faChevronLeft, faChevronRight, faArrowLeft } from '@fortawesome/free-solid-svg-icons';
import { ChapterService } from '../../services/chapter.service';
import { Chapter, ContentBlock } from '../../models/chapter.model';
import { Location } from '@angular/common';

@Component({
  selector: 'app-chapter-view',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatButtonModule,
    MatIconModule,
    FontAwesomeModule
  ],
  template: `
    <div class="chapters-carousel-container">
      <div class="chapters-scroll" #scrollContainer>
        @for (chapter of allChapters; track chapter.id) {
          <div class="chapter-slide" [attr.data-chapter-id]="chapter.id" #chapterSlide>
            <div class="chapter-content-wrapper">
              <div class="chapter-header">
                <span class="chapter-number">Capítulo {{ chapter.order }}</span>
                <h1>{{ chapter.title }}</h1>
                @if (chapter.description) {
                  <p class="description">{{ chapter.description }}</p>
                }
              </div>

              <div class="chapter-content">
                @for (block of getBlocksForChapter(chapter); track block.order) {
                  <div class="content-block">
                    @switch (block.type) {
                      @case ('text') {
                        <div class="text-block" [innerHTML]="block.content"></div>
                      }
                      @case ('image') {
                        <div class="image-block">
                          <img [src]="block.imageUrl" [alt]="block.imageCaption || 'Imagem do capítulo'">
                          @if (block.imageCaption) {
                            <p class="image-caption">{{ block.imageCaption }}</p>
                          }
                        </div>
                      }
                      @case ('table') {
                        <div class="table-block">
                          @if (block.tableData) {
                            <table>
                              <thead>
                                <tr>
                                  @for (header of block.tableData.headers; track header) {
                                    <th>{{ header }}</th>
                                  }
                                </tr>
                              </thead>
                              <tbody>
                                @for (row of block.tableData.rows; track row) {
                                  <tr>
                                    @for (cell of row; track cell) {
                                      <td>{{ cell }}</td>
                                    }
                                  </tr>
                                }
                              </tbody>
                            </table>
                          }
                        </div>
                      }
                    }
                  </div>
                }
              </div>
            </div>
          </div>
        }
      </div>

      <!-- Bottom Navigation Bar -->
      <div class="bottom-nav">
        <button mat-icon-button (click)="previousChapter()" [disabled]="currentChapterIndex === 0">
          <fa-icon [icon]="faChevronLeft"></fa-icon>
        </button>
        
        <button mat-icon-button (click)="goBack()">
          <fa-icon [icon]="faArrowLeft"></fa-icon>
        </button>
        
        <button mat-icon-button (click)="nextChapter()" [disabled]="currentChapterIndex === allChapters.length - 1">
          <fa-icon [icon]="faChevronRight"></fa-icon>
        </button>
      </div>
    </div>
  `,
  styles: [`
    .chapters-carousel-container {
      position: fixed;
      top: 64px;
      left: 0;
      right: 0;
      bottom: 0;
      overflow: hidden;
    }

    .chapters-scroll {
      display: flex;
      height: calc(100vh - 64px - 64px); /* altura total - toolbar - bottom nav */
      overflow-x: auto;
      overflow-y: hidden;
      scroll-snap-type: x mandatory;
      scroll-behavior: smooth;
      -webkit-overflow-scrolling: touch;
      touch-action: pan-x pan-y;
      cursor: grab;
    }

    .chapters-scroll::-webkit-scrollbar {
      display: none;
    }

    .chapter-slide {
      flex: 0 0 100vw;
      width: 100vw;
      height: 100%;
      scroll-snap-align: start;
      overflow-y: auto;
      overflow-x: hidden;
    }

    .chapter-content-wrapper {
      max-width: 800px;
      margin: 0 auto;
      padding: 32px 24px;
      min-height: 100%;
      box-sizing: border-box;
      width: 100%;
    }

    .chapter-header {
      margin-bottom: 48px;
    }

    .chapter-number {
      display: inline-block;
      color: var(--dnd-accent);
      font-size: 14px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 1px;
      margin-bottom: 8px;
    }

    .chapter-header h1 {
      font-size: 42px;
      color: var(--dnd-text-primary);
      margin: 0 0 16px 0;
      font-weight: 700;
      line-height: 1.2;
      word-wrap: break-word;
      overflow-wrap: break-word;
      max-width: 100%;
    }

    .description {
      font-size: 18px;
      color: var(--dnd-text-secondary);
      margin: 0;
      font-style: italic;
      word-wrap: break-word;
      overflow-wrap: break-word;
      max-width: 100%;
    }

    .chapter-content {
      margin-bottom: 48px;
      max-width: 100%;
      overflow-wrap: break-word;
    }

    .content-block {
      margin-bottom: 32px;
      max-width: 100%;
      overflow-wrap: break-word;
    }

    .text-block {
      color: var(--dnd-text-primary);
      font-size: 18px;
      line-height: 1.8;
      font-family: 'Georgia', 'Times New Roman', serif;
      word-wrap: break-word;
      overflow-wrap: break-word;
      hyphens: auto;
      max-width: 100%;
    }

    .text-block :deep(p) {
      margin-bottom: 1.5em;
      word-wrap: break-word;
      overflow-wrap: break-word;
      max-width: 100%;
    }

    .text-block :deep(h1),
    .text-block :deep(h2),
    .text-block :deep(h3),
    .text-block :deep(h4),
    .text-block :deep(h5),
    .text-block :deep(h6) {
      color: var(--dnd-text-primary);
      margin-top: 1.5em;
      margin-bottom: 0.75em;
      font-weight: 700;
      word-wrap: break-word;
      overflow-wrap: break-word;
      max-width: 100%;
    }

    .text-block :deep(strong) {
      color: var(--dnd-accent);
      font-weight: 600;
    }

    .text-block :deep(em) {
      color: var(--dnd-gold);
    }

    .text-block :deep(ul),
    .text-block :deep(ol) {
      margin-bottom: 1.5em;
      padding-left: 2em;
      word-wrap: break-word;
      overflow-wrap: break-word;
      max-width: 100%;
    }

    .text-block :deep(li) {
      margin-bottom: 0.5em;
      word-wrap: break-word;
      overflow-wrap: break-word;
      max-width: 100%;
    }

    .image-block {
      text-align: center;
      margin: 48px 0;
    }

    .image-block img {
      max-width: 100%;
      height: auto;
      border-radius: 8px;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.4);
    }

    .image-caption {
      margin-top: 16px;
      font-size: 14px;
      color: var(--dnd-text-secondary);
      font-style: italic;
    }

    .table-block {
      overflow-x: auto;
      margin: 32px 0;
      max-width: 100%;
    }

    .table-block table {
      width: 100%;
      max-width: 100%;
      border-collapse: collapse;
      background-color: var(--dnd-card-bg);
      border-radius: 8px;
      overflow: hidden;
      table-layout: auto;
    }

    .table-block th,
    .table-block td {
      padding: 12px 16px;
      text-align: left;
      border-bottom: 1px solid var(--dnd-border);
      color: var(--dnd-text-primary);
      word-wrap: break-word;
      overflow-wrap: break-word;
      max-width: 300px;
    }

    .table-block th {
      background-color: var(--dnd-surface);
      font-weight: 600;
      color: var(--dnd-accent);
      text-transform: uppercase;
      font-size: 12px;
      letter-spacing: 1px;
    }

    .table-block tr:last-child td {
      border-bottom: none;
    }

    .table-block tr:hover td {
      background-color: var(--dnd-surface);
    }

    /* Bottom Navigation Bar */
    .bottom-nav {
      position: fixed;
      bottom: 0;
      left: 0;
      right: 0;
      height: 64px;
      background-color: var(--dnd-card-bg);
      border-top: 1px solid var(--dnd-border);
      display: flex;
      justify-content: center;
      align-items: center;
      gap: 48px;
      z-index: 100;
    }

    .bottom-nav button {
      color: var(--dnd-text-primary);
      width: 48px;
      height: 48px;
    }

    .bottom-nav button:not([disabled]):hover {
      color: var(--dnd-accent);
      background-color: rgba(197, 49, 49, 0.1);
    }

    .bottom-nav button[disabled] {
      color: var(--dnd-text-secondary);
      opacity: 0.3;
    }

    .bottom-nav fa-icon {
      font-size: 24px;
    }

    /* Responsive */
    @media (max-width: 768px) {
      .chapter-header h1 {
        font-size: 32px;
      }

      .text-block {
        font-size: 16px;
      }

      .chapter-content-wrapper {
        padding: 24px 16px;
      }
    }
  `]
})
export class ChapterViewComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChildren('chapterSlide') chapterSlides!: QueryList<ElementRef>;
  @ViewChildren('scrollContainer') scrollContainer!: QueryList<ElementRef>;

  faChevronLeft = faChevronLeft;
  faChevronRight = faChevronRight;
  faArrowLeft = faArrowLeft;

  allChapters: Chapter[] = [];
  currentChapterIndex: number = 0;
  private scrollTimeout: any;
  private observer?: IntersectionObserver;
  
  // Mouse drag variables
  private isDragging = false;
  private startX = 0;
  private scrollLeft = 0;
  private boundMouseDown: any;
  private boundMouseMove: any;
  private boundMouseUp: any;
  private mouseDragSetup = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private chapterService: ChapterService,
    private location: Location
  ) {
    // Bind event handlers once to maintain stable references
    this.boundMouseDown = this.onMouseDown.bind(this);
    this.boundMouseMove = this.onMouseMove.bind(this);
    this.boundMouseUp = this.onMouseUp.bind(this);
  }

  ngOnInit(): void {
    this.loadChapters();
  }

  ngAfterViewInit(): void {
    this.chapterSlides.changes.subscribe(() => {
      this.setupIntersectionObserver();
      this.setupMouseDrag();
    });
    
    if (this.chapterSlides.length > 0) {
      this.setupIntersectionObserver();
      this.setupMouseDrag();
    }
  }

  ngOnDestroy(): void {
    if (this.scrollTimeout) {
      clearTimeout(this.scrollTimeout);
    }
    if (this.observer) {
      this.observer.disconnect();
    }
    this.removeMouseDragListeners();
  }

  setupMouseDrag(): void {
    const container = this.scrollContainer.first?.nativeElement;
    if (!container || this.mouseDragSetup) return;

    container.addEventListener('mousedown', this.boundMouseDown);
    container.addEventListener('mouseleave', this.boundMouseUp);
    container.addEventListener('mouseup', this.boundMouseUp);
    container.addEventListener('mousemove', this.boundMouseMove);
    this.mouseDragSetup = true;
  }

  removeMouseDragListeners(): void {
    const container = this.scrollContainer.first?.nativeElement;
    if (!container || !this.mouseDragSetup) return;

    container.removeEventListener('mousedown', this.boundMouseDown);
    container.removeEventListener('mouseleave', this.boundMouseUp);
    container.removeEventListener('mouseup', this.boundMouseUp);
    container.removeEventListener('mousemove', this.boundMouseMove);
    this.mouseDragSetup = false;
  }

  onMouseDown(e: MouseEvent): void {
    const container = this.scrollContainer.first?.nativeElement;
    if (!container) return;

    this.isDragging = true;
    this.startX = e.pageX - container.offsetLeft;
    this.scrollLeft = container.scrollLeft;
    container.style.cursor = 'grabbing';
    container.style.userSelect = 'none';
  }

  onMouseUp(): void {
    const container = this.scrollContainer.first?.nativeElement;
    if (!container) return;

    this.isDragging = false;
    container.style.cursor = 'grab';
    container.style.userSelect = 'auto';
  }

  onMouseMove(e: MouseEvent): void {
    if (!this.isDragging) return;
    
    e.preventDefault();
    const container = this.scrollContainer.first?.nativeElement;
    if (!container) return;

    const x = e.pageX - container.offsetLeft;
    const walk = (x - this.startX) * 2;
    container.scrollLeft = this.scrollLeft - walk;
  }

  setupIntersectionObserver(): void {
    if (this.observer) {
      this.observer.disconnect();
    }

    const container = this.scrollContainer.first?.nativeElement;
    if (!container) return;

    this.observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.5) {
            const chapterId = entry.target.getAttribute('data-chapter-id');
            const index = this.allChapters.findIndex(c => c.id === chapterId);
            if (index !== -1 && index !== this.currentChapterIndex) {
              this.currentChapterIndex = index;
              this.updateUrl();
            }
          }
        });
      },
      {
        threshold: [0, 0.25, 0.5, 0.75, 1],
        root: container
      }
    );

    this.chapterSlides.forEach(slide => {
      this.observer!.observe(slide.nativeElement);
    });
  }

  loadChapters(): void {
    this.chapterService.getChapters().subscribe(chapters => {
      this.allChapters = chapters.sort((a, b) => a.order - b.order);
      
      const chapterId = this.route.snapshot.paramMap.get('id');
      if (chapterId) {
        const index = this.allChapters.findIndex(c => c.id === chapterId);
        if (index !== -1) {
          this.currentChapterIndex = index;
          
          // Aguardar a view ser renderizada antes de fazer scroll
          setTimeout(() => {
            this.scrollToChapter(index);
          }, 100);
        }
      }
    });
  }

  getBlocksForChapter(chapter: Chapter): ContentBlock[] {
    return [...chapter.contentBlocks].sort((a, b) => a.order - b.order);
  }

  scrollToChapter(index: number): void {
    const slides = this.chapterSlides.toArray();
    if (slides[index]) {
      slides[index].nativeElement.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
        inline: 'start'
      });
    }
  }

  previousChapter(): void {
    if (this.currentChapterIndex > 0) {
      this.currentChapterIndex--;
      this.scrollToChapter(this.currentChapterIndex);
      this.updateUrl();
    }
  }

  nextChapter(): void {
    if (this.currentChapterIndex < this.allChapters.length - 1) {
      this.currentChapterIndex++;
      this.scrollToChapter(this.currentChapterIndex);
      this.updateUrl();
    }
  }

  goBack(): void {
    this.location.back();
  }

  private updateUrl(): void {
    const chapter = this.allChapters[this.currentChapterIndex];
    if (chapter?.id) {
      this.router.navigate(['/chapters', chapter.id, 'view'], { replaceUrl: true });
    }
  }
}
