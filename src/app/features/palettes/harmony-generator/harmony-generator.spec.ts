import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HarmonyGenerator } from './harmony-generator';

describe('HarmonyGenerator', () => {
  let component: HarmonyGenerator;
  let fixture: ComponentFixture<HarmonyGenerator>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HarmonyGenerator],
    }).compileComponents();

    fixture = TestBed.createComponent(HarmonyGenerator);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
