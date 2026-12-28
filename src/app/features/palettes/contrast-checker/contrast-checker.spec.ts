import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ContrastChecker } from './contrast-checker';

describe('ContrastChecker', () => {
  let component: ContrastChecker;
  let fixture: ComponentFixture<ContrastChecker>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ContrastChecker],
    }).compileComponents();

    fixture = TestBed.createComponent(ContrastChecker);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
