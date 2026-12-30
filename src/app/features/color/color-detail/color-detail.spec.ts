import { provideRouter } from '@angular/router';
import { TestBed } from '@angular/core/testing';
import { ColorDetail } from './color-detail';

describe('ColorDetail', () => {
  it('shows the closest Wada color', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(ColorDetail);
    fixture.componentRef.setInput('hex', 'ff7a59');
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('Grenadine Pink');
  });
});