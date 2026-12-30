import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { vi } from 'vitest';
import { AuthService } from '../../../core/services/auth-service';
import { Register } from './register';

describe('Register', () => {
  it('does not create the account if the passwords differ', async () => {
    const auth = { configured: true, register: vi.fn() };
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: AuthService, useValue: auth }],
    });
    const component = TestBed.createComponent(Register).componentInstance;
    await component.submit(new Event('submit'), 'Alex', 'a@b.it', 'password1', 'password2');
    expect(auth.register).not.toHaveBeenCalled();
    expect(component.error()).toBe('The two passwords are different.');
  });
});