import { Injectable } from '@angular/core';
import { Observable, combineLatest, map } from 'rxjs';
import { ChapterService } from './chapter.service';
import { CharacterService } from './character.service';
import { LocationService } from './location.service';
import { IndexCardService } from './index-card.service';

export interface SearchResult {
  type: 'chapter' | 'character' | 'location' | 'indexCard';
  id: string;
  title: string;
  description?: string;
  relevance?: number;
}

@Injectable({
  providedIn: 'root'
})
export class SearchService {
  constructor(
    private chapterService: ChapterService,
    private characterService: CharacterService,
    private locationService: LocationService,
    private indexCardService: IndexCardService
  ) {}

  search(searchTerm: string): Observable<SearchResult[]> {
    if (!searchTerm || searchTerm.trim().length === 0) {
      return new Observable(observer => {
        observer.next([]);
        observer.complete();
      });
    }

    const term = searchTerm.toLowerCase().trim();

    return combineLatest([
      this.chapterService.getChapters(),
      this.characterService.getCharacters(),
      this.locationService.getLocations(),
      this.indexCardService.getIndexCards()
    ]).pipe(
      map(([chapters, characters, locations, cards]) => {
        const results: SearchResult[] = [];

        chapters.forEach(chapter => {
          if (this.matchesSearch(chapter.title, chapter.description, term)) {
            results.push({
              type: 'chapter',
              id: chapter.id!,
              title: chapter.title,
              description: chapter.description
            });
          }
        });

        characters.forEach(character => {
          if (this.matchesSearch(character.name, character.description, term)) {
            results.push({
              type: 'character',
              id: character.id!,
              title: character.name,
              description: `${character.race || ''} ${character.class || ''}`.trim()
            });
          }
        });

        locations.forEach(location => {
          if (this.matchesSearch(location.name, location.description, term)) {
            results.push({
              type: 'location',
              id: location.id!,
              title: location.name,
              description: location.type
            });
          }
        });

        cards.forEach(card => {
          if (this.matchesSearch(card.title, card.content, term)) {
            results.push({
              type: 'indexCard',
              id: card.id!,
              title: card.title,
              description: card.category
            });
          }
        });

        return results;
      })
    );
  }

  private matchesSearch(title?: string, description?: string, searchTerm?: string): boolean {
    if (!searchTerm) return false;
    const titleMatch = title?.toLowerCase().includes(searchTerm) || false;
    const descMatch = description?.toLowerCase().includes(searchTerm) || false;
    return titleMatch || descMatch;
  }
}
