import { TestBed } from '@angular/core/testing';
import { AuthService } from '../../../core/services/auth-service';
import { ResetPassword } from './reset-password';

describe('ResetPassword', () => {
  it('confirms that the message was requested', async () => {
    const auth = { configured: true, resetPassword: async () => {} };
    TestBed.configureTestingModule({ providers: [{ provide: AuthService, useValue: auth }] });
    const fixture = TestBed.createComponent(ResetPassword);
    await fixture.componentInstance.submit(new Event('submit'), 'a@b.it');
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('you will receive an email');
  });
});