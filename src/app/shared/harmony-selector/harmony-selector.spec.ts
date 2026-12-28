import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HarmonySelector } from './harmony-selector';

describe('HarmonySelector', () => {
  let component: HarmonySelector;
  let fixture: ComponentFixture<HarmonySelector>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HarmonySelector],
    }).compileComponents();

    fixture = TestBed.createComponent(HarmonySelector);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
