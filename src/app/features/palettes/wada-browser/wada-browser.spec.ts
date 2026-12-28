import { ComponentFixture, TestBed } from '@angular/core/testing';
import { WadaBrowser } from './wada-browser';

describe('WadaBrowser', () => {
  let component: WadaBrowser;
  let fixture: ComponentFixture<WadaBrowser>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WadaBrowser],
    }).compileComponents();

    fixture = TestBed.createComponent(WadaBrowser);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
