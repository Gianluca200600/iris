import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CompleteWardrobe } from './complete-wardrobe';

describe('CompleteWardrobe', () => {
  let component: CompleteWardrobe;
  let fixture: ComponentFixture<CompleteWardrobe>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CompleteWardrobe],
    }).compileComponents();

    fixture = TestBed.createComponent(CompleteWardrobe);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
