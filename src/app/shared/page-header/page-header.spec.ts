import { TestBed } from '@angular/core/testing';
import { PageHeader } from './page-header';

describe('PageHeader', () => {
  async function render(back: boolean) {
    const fixture = TestBed.createComponent(PageHeader);
    fixture.componentRef.setInput('heading', 'Palettes');
    fixture.componentRef.setInput('back', back);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('shows the heading and the back button', async () => {
    const element = await render(true);
    expect(element.querySelector('h1')?.textContent).toContain('Palettes');
    expect(element.querySelector('button')).not.toBeNull();
  });

  it('hides the back button', async () => {
    expect((await render(false)).querySelector('button')).toBeNull();
  });
});