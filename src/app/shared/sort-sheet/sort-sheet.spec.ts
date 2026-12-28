import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SortSheet } from './sort-sheet';

describe('SortSheet', () => {
  let component: SortSheet;
  let fixture: ComponentFixture<SortSheet>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SortSheet],
    }).compileComponents();

    fixture = TestBed.createComponent(SortSheet);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
