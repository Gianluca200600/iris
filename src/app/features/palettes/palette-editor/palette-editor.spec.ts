import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PaletteEditor } from './palette-editor';

describe('PaletteEditor', () => {
  let component: PaletteEditor;
  let fixture: ComponentFixture<PaletteEditor>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PaletteEditor],
    }).compileComponents();

    fixture = TestBed.createComponent(PaletteEditor);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
