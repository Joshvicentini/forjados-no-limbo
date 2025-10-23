import { Routes } from '@angular/router';
import { MainLayoutComponent } from './components/layout/main-layout.component';
import { HomeComponent } from './components/home/home.component';
import { LoginComponent } from './components/auth/login.component';
import { ChaptersListComponent } from './components/chapters/chapters-list.component';
import { ChapterViewComponent } from './components/chapters/chapter-view.component';
import { ChapterEditComponent } from './components/chapters/chapter-edit.component';
import { TextBlockEditComponent } from './components/chapters/blocks/text-block-edit.component';
import { ImageBlockEditComponent } from './components/chapters/blocks/image-block-edit.component';
import { TableBlockEditComponent } from './components/chapters/blocks/table-block-edit.component';
import { CharactersListComponent } from './components/characters/characters-list.component';
import { CharacterEditComponent } from './components/characters/character-edit.component';
import { CharacterDetailComponent } from './components/characters/character-detail.component';
import { LocationsListComponent } from './components/locations/locations-list.component';
import { LocationEditComponent } from './components/locations/location-edit.component';
import { LocationDetailComponent } from './components/locations/location-detail.component';
import { IndexCardsListComponent } from './components/index-cards/index-cards-list.component';
import { IndexCardEditComponent } from './components/index-cards/index-card-edit.component';
import { DataTablesListComponent } from './components/data-tables/data-tables-list.component';
import { DataTableEditComponent } from './components/data-tables/data-table-edit.component';
import { SearchResultsComponent } from './components/shared/search-results.component';

export const routes: Routes = [
  {
    path: 'login',
    component: LoginComponent
  },
  {
    path: '',
    component: MainLayoutComponent,
    children: [
      { path: '', component: HomeComponent },
      { path: 'chapters', component: ChaptersListComponent },
      { path: 'chapters/new', component: ChapterEditComponent },
      { path: 'chapters/:id/view', component: ChapterViewComponent },
      { path: 'chapters/:id', component: ChapterEditComponent },
      { path: 'chapters/:chapterId/blocks/:blockIndex', component: TextBlockEditComponent },
      { path: 'chapters/:chapterId/blocks/:blockIndex/image', component: ImageBlockEditComponent },
      { path: 'chapters/:chapterId/blocks/:blockIndex/table', component: TableBlockEditComponent },
      { path: 'characters', component: CharactersListComponent },
      { path: 'characters/new', component: CharacterEditComponent },
      { path: 'characters/:id/edit', component: CharacterEditComponent },
      { path: 'characters/:id', component: CharacterDetailComponent },
      { path: 'locations', component: LocationsListComponent },
      { path: 'locations/new', component: LocationEditComponent },
      { path: 'locations/:id/edit', component: LocationEditComponent },
      { path: 'locations/:id', component: LocationDetailComponent },
      { path: 'index-cards', component: IndexCardsListComponent },
      { path: 'index-cards/new', component: IndexCardEditComponent },
      { path: 'index-cards/:id', component: IndexCardEditComponent },
      { path: 'data-tables', component: DataTablesListComponent },
      { path: 'data-tables/new', component: DataTableEditComponent },
      { path: 'data-tables/:id', component: DataTableEditComponent },
      { path: 'search', component: SearchResultsComponent }
    ]
  }
];
