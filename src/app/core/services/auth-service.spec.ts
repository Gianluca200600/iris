import { authMessage } from './auth-service';

describe('authMessage', () => {
  it('explains the known errors', () => {
    expect(authMessage({ code: 'auth/invalid-credential' })).toBe('Wrong email or password.');
    expect(authMessage(new Error('boom'))).toBe('Something went wrong. Try again.');
  });

  it('says nothing when the user closes the sign-in window', () => {
    expect(authMessage({ code: 'auth/popup-closed-by-user' })).toBe('');
    expect(authMessage(new Error('The user canceled the sign-in flow.'))).toBe('');
  });
});