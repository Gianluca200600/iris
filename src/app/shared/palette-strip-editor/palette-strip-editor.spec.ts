import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PaletteStripEditor } from './palette-strip-editor';

describe('PaletteStripEditor', () => {
  let component: PaletteStripEditor;
  let fixture: ComponentFixture<PaletteStripEditor>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PaletteStripEditor],
    }).compileComponents();

    fixture = TestBed.createComponent(PaletteStripEditor);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
