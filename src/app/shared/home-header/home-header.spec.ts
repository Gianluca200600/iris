import { TestBed } from '@angular/core/testing';
import { HomeHeader } from './home-header';

describe('HomeHeader', () => {
  it('greets the user by name when available', async () => {
    const fixture = TestBed.createComponent(HomeHeader);
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('Hello!');

    fixture.componentInstance.userName.set('Alex');
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('Hello, Alex');
  });
});
