import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ContrastPreview } from './contrast-preview';

describe('ContrastPreview', () => {
  let component: ContrastPreview;
  let fixture: ComponentFixture<ContrastPreview>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ContrastPreview],
    }).compileComponents();

    fixture = TestBed.createComponent(ContrastPreview);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
