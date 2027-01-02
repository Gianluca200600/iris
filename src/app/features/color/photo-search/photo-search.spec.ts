import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { vi } from 'vitest';
import { PhotoService } from '../../../core/services/photo-service';
import { PhotoSearch } from './photo-search';

describe('PhotoSearch', () => {
  it('passes the colors to the palette editor', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    TestBed.inject(PhotoService).searched.set({
      photo: 'data:image/jpeg;base64,',
      colors: [{ hex: '#FF0000', weight: 0.6 }, { hex: '#00FF00', weight: 0.4 }],
    });
    const fixture = TestBed.createComponent(PhotoSearch);
    await fixture.whenStable();
    expect(fixture.componentInstance.paletteQuery()).toEqual({ colors: 'FF0000-00FF00' });
  });

  it('selects the main color, then the tapped one', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    TestBed.inject(PhotoService).searched.set({
      photo: 'data:image/jpeg;base64,',
      colors: [{ hex: '#FF0000', weight: 0.6 }, { hex: '#00FF00', weight: 0.4 }],
    });
    const component = TestBed.createComponent(PhotoSearch).componentInstance;
    expect(component.selected()).toBe('#FF0000');
    component.select('#00FF00');
    expect(component.selected()).toBe('#00FF00');
  });

  it('finds the colors only after the photo is cut', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const photos = TestBed.inject(PhotoService);
    const image = { width: 100, height: 50, close: vi.fn() } as unknown as ImageBitmap;
    vi.spyOn(photos, 'open').mockResolvedValue(image);
    const analyze = vi.spyOn(photos, 'analyze').mockResolvedValue({
      photo: 'data:image/jpeg;base64,', colors: [{ hex: '#123456', weight: 1 }],
    });
    const component = TestBed.createComponent(PhotoSearch).componentInstance;

    await component.addPhoto({ files: [new Blob()], value: '' } as unknown as HTMLInputElement);
    expect(component.cropping()).toBe(image);
    expect(analyze).not.toHaveBeenCalled();

    await component.usePhoto(new Blob());
    expect(image.close).toHaveBeenCalled();
    expect(component.cropping()).toBeNull();
    expect(component.selected()).toBe('#123456');
  });
});