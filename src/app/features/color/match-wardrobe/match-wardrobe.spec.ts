import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatchWardrobe } from './match-wardrobe';

describe('MatchWardrobe', () => {
  let component: MatchWardrobe;
  let fixture: ComponentFixture<MatchWardrobe>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MatchWardrobe],
    }).compileComponents();

    fixture = TestBed.createComponent(MatchWardrobe);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
