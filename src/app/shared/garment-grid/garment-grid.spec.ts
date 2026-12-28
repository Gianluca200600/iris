import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GarmentGrid } from './garment-grid';

describe('GarmentGrid', () => {
  let component: GarmentGrid;
  let fixture: ComponentFixture<GarmentGrid>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GarmentGrid],
    }).compileComponents();

    fixture = TestBed.createComponent(GarmentGrid);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
