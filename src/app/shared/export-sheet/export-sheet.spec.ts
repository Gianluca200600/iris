import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ExportSheet } from './export-sheet';

describe('ExportSheet', () => {
  let component: ExportSheet;
  let fixture: ComponentFixture<ExportSheet>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ExportSheet],
    }).compileComponents();

    fixture = TestBed.createComponent(ExportSheet);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
