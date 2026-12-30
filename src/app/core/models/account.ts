export interface Account {
  uid: string;
  email: string;
  name: string;
  verified: boolean; // the email address was confirmed
  provider: 'password' | 'google'; // how the user proves who they are
}