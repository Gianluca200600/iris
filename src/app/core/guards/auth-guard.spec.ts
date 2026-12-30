import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, provideRouter, RouterStateSnapshot, UrlTree } from '@angular/router';
import { AuthService } from '../services/auth-service';
import { authGuard } from './auth-guard';

describe('authGuard', () => {
  async function run(user: object | null) {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: { ready: Promise.resolve(), user: () => user } },
      ],
    });
    return TestBed.runInInjectionContext(
      () => authGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot));
  }

  it('lets a signed-in user through', async () => {
    expect(await run({ uid: '1' })).toBe(true);
  });

  it('sends the others to the login page', async () => {
    expect(String(await run(null) as UrlTree)).toBe('/login');
  });
});
