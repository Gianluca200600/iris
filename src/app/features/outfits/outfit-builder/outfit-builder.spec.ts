import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OutfitBuilder } from './outfit-builder';

describe('OutfitBuilder', () => {
  let component: OutfitBuilder;
  let fixture: ComponentFixture<OutfitBuilder>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OutfitBuilder],
    }).compileComponents();

    fixture = TestBed.createComponent(OutfitBuilder);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
