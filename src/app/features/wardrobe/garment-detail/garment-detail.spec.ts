import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GarmentDetail } from './garment-detail';

describe('GarmentDetail', () => {
  let component: GarmentDetail;
  let fixture: ComponentFixture<GarmentDetail>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GarmentDetail],
    }).compileComponents();

    fixture = TestBed.createComponent(GarmentDetail);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
