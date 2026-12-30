import { TestBed } from '@angular/core/testing';
import { RemoteStorageService } from './remote-storage-service';

describe('RemoteStorageService', () => {
  it('should be created', () => {
    TestBed.configureTestingModule({});
    expect(TestBed.inject(RemoteStorageService)).toBeTruthy();
  });
});