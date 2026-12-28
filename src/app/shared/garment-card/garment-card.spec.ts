import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GarmentCard } from './garment-card';

describe('GarmentCard', () => {
  let component: GarmentCard;
  let fixture: ComponentFixture<GarmentCard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GarmentCard],
    }).compileComponents();

    fixture = TestBed.createComponent(GarmentCard);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
