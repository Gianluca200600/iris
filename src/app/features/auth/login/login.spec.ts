import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AuthService } from '../../../core/services/auth-service';
import { Login } from './login';

describe('Login', () => {
  it('explains why the login failed', async () => {
    const auth = { configured: true, login: () => Promise.reject({ code: 'auth/invalid-credential' }) };
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: AuthService, useValue: auth }],
    });
    const fixture = TestBed.createComponent(Login);
    await fixture.componentInstance.submit(new Event('submit'), 'a@b.it', 'x');
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('Wrong email or password.');
  });
});