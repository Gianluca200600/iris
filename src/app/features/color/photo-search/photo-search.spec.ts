import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PhotoSearch } from './photo-search';

describe('PhotoSearch', () => {
  let component: PhotoSearch;
  let fixture: ComponentFixture<PhotoSearch>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PhotoSearch],
    }).compileComponents();

    fixture = TestBed.createComponent(PhotoSearch);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
