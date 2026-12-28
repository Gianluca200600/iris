import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LightnessSlider } from './lightness-slider';

describe('LightnessSlider', () => {
  let component: LightnessSlider;
  let fixture: ComponentFixture<LightnessSlider>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LightnessSlider],
    }).compileComponents();

    fixture = TestBed.createComponent(LightnessSlider);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
