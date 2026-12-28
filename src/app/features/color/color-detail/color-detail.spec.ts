import { TestBed } from '@angular/core/testing';
import { ColorDetail } from './color-detail';

describe('ColorDetail', () => {
  it('show closest Wada color', async () => {
    const fixture = TestBed.createComponent(ColorDetail);
    fixture.componentRef.setInput('hex', 'ff7a59');
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('Grenadine Pink');
  });
});