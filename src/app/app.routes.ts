import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth-guard';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'color' },
  {
    path: 'color',
    loadComponent: () =>
      import('./features/color/color-picker/color-picker').then((m) => m.ColorPicker),
  },
  {
    path: 'color/:hex',
    loadComponent: () =>
      import('./features/color/color-detail/color-detail').then((m) => m.ColorDetail),
  },
  {
    path: 'photo',
    loadComponent: () =>
      import('./features/color/photo-search/photo-search').then((m) => m.PhotoSearch),
  },
  {
    path: 'match/:hex',
    loadComponent: () =>
      import('./features/color/match-wardrobe/match-wardrobe').then((m) => m.MatchWardrobe),
  },
  {
    path: 'wardrobe',
    loadComponent: () =>
      import('./features/wardrobe/wardrobe/wardrobe').then((m) => m.Wardrobe),
  },
  {
    path: 'wardrobe/archive',
    loadComponent: () =>
      import('./features/wardrobe/archive/archive').then((m) => m.Archive),
  },
  {
    path: 'wardrobe/complete',
    loadComponent: () =>
      import('./features/wardrobe/complete-wardrobe/complete-wardrobe').then((m) => m.CompleteWardrobe),
  },
  {
    path: 'wardrobe/new', // must come before 'wardrobe/:id'
    loadComponent: () =>
      import('./features/wardrobe/garment-edit/garment-edit').then((m) => m.GarmentEdit),
  },
  {
    path: 'wardrobe/:id',
    loadComponent: () =>
      import('./features/wardrobe/garment-detail/garment-detail').then((m) => m.GarmentDetail),
  },
  {
    path: 'wardrobe/:id/edit',
    loadComponent: () =>
      import('./features/wardrobe/garment-edit/garment-edit').then((m) => m.GarmentEdit),
  },
  {
    path: 'outfits',
    loadComponent: () =>
      import('./features/outfits/outfit-list/outfit-list').then((m) => m.OutfitList),
  },
  {
    path: 'outfits/new',
    loadComponent: () =>
      import('./features/outfits/outfit-builder/outfit-builder').then((m) => m.OutfitBuilder),
  },
  {
    path: 'outfits/:id',
    loadComponent: () =>
      import('./features/outfits/outfit-detail/outfit-detail').then((m) => m.OutfitDetail),
  },
  {
    path: 'outfits/:id/edit',
    loadComponent: () =>
      import('./features/outfits/outfit-builder/outfit-builder').then((m) => m.OutfitBuilder),
  },
  {
    path: 'palettes',
    loadComponent: () =>
      import('./features/palettes/palette-list/palette-list').then((m) => m.PaletteList),
  },
  {
    path: 'palettes/new',
    loadComponent: () =>
      import('./features/palettes/palette-editor/palette-editor').then((m) => m.PaletteEditor),
  },
  {
    path: 'palettes/harmony',
    loadComponent: () =>
      import('./features/palettes/harmony-generator/harmony-generator').then((m) => m.HarmonyGenerator),
  },
  {
    path: 'palettes/wada',
    loadComponent: () =>
      import('./features/palettes/wada-browser/wada-browser').then((m) => m.WadaBrowser),
  },
  {
    path: 'palettes/contrast',
    loadComponent: () =>
      import('./features/palettes/contrast-checker/contrast-checker').then((m) => m.ContrastChecker),
  },
  {
    path: 'palettes/:id',
    loadComponent: () =>
      import('./features/palettes/palette-detail/palette-detail').then((m) => m.PaletteDetail),
  },
  {
    path: 'login',
    loadComponent: () =>
      import('./features/auth/login/login').then((m) => m.Login),
  },
  {
    path: 'register',
    loadComponent: () =>
      import('./features/auth/register/register').then((m) => m.Register),
  },
  {
    path: 'reset-password',
    loadComponent: () =>
      import('./features/auth/reset-password/reset-password').then((m) => m.ResetPassword),
  },
  {
    path: 'account', canActivate: [authGuard],
    loadComponent: () =>
      import('./features/auth/account/account').then((m) => m.Account),
  },
  {
    path: 'settings',
    loadComponent: () =>
      import('./features/settings/settings').then((m) => m.Settings),
  },
  { path: '**', redirectTo: 'color' },
];