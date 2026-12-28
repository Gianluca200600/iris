import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NewGarmentSheet } from './new-garment-sheet';

describe('NewGarmentSheet', () => {
  let component: NewGarmentSheet;
  let fixture: ComponentFixture<NewGarmentSheet>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NewGarmentSheet],
    }).compileComponents();

    fixture = TestBed.createComponent(NewGarmentSheet);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
