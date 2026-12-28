import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PaletteBar } from './palette-bar';

describe('PaletteBar', () => {
  let component: PaletteBar;
  let fixture: ComponentFixture<PaletteBar>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PaletteBar],
    }).compileComponents();

    fixture = TestBed.createComponent(PaletteBar);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
