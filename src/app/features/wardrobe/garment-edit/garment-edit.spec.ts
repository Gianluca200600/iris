import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GarmentEdit } from './garment-edit';

describe('GarmentEdit', () => {
  let component: GarmentEdit;
  let fixture: ComponentFixture<GarmentEdit>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GarmentEdit],
    }).compileComponents();

    fixture = TestBed.createComponent(GarmentEdit);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
