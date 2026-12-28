import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OutfitDetail } from './outfit-detail';

describe('OutfitDetail', () => {
  let component: OutfitDetail;
  let fixture: ComponentFixture<OutfitDetail>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OutfitDetail],
    }).compileComponents();

    fixture = TestBed.createComponent(OutfitDetail);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
