import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ColorSearchInput } from './color-search-input';

describe('ColorSearchInput', () => {
  let component: ColorSearchInput;
  let fixture: ComponentFixture<ColorSearchInput>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ColorSearchInput],
    }).compileComponents();

    fixture = TestBed.createComponent(ColorSearchInput);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
