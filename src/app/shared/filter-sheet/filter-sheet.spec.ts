import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FilterSheet } from './filter-sheet';

describe('FilterSheet', () => {
  let component: FilterSheet;
  let fixture: ComponentFixture<FilterSheet>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FilterSheet],
    }).compileComponents();

    fixture = TestBed.createComponent(FilterSheet);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
