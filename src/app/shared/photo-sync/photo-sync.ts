import { Component, inject, input, OnInit, signal } from '@angular/core';
import { PhotoKeyService, WrongPassword } from '../../core/services/photo-key-service';
import { SyncService } from '../../core/services/sync-service';

// The switch of the photo sync, in the account page
@Component({
  selector: 'app-photo-sync',
  templateUrl: './photo-sync.html',
  host: { class: 'flex flex-col gap-3' },
})
export class PhotoSync implements OnInit {
  protected keys = inject(PhotoKeyService);
  private sync = inject(SyncService);

  readonly uid = input.required<string>();

  // 'create' the first time, 'unlock' if the password exists, 'forgot' and 'off' confirm
  readonly step = signal<'closed' | 'create' | 'unlock' | 'forgot' | 'off'>('closed');
  readonly busy = signal(false);
  readonly error = signal('');
  readonly repeated = signal(''); // second copy of a new password

  ngOnInit() {
    return this.keys.refresh(this.uid());
  }

  open() {
    return this.run(async () => {
      this.step.set((await this.keys.hasPassword(this.uid())) ? 'unlock' : 'create');
    });
  }

  async submit(event: Event, password: string, repeated: string) {
    event.preventDefault(); // do not reload the page
    if (this.step() === 'create' && password !== repeated) {
      this.error.set('The two passwords are different.');
      return;
    }
    await this.run(async () => {
      await this.keys.enable(this.uid(), password);
      this.step.set('closed');
      if (!(await this.sync.sync())) this.error.set('Sync failed. It will be tried again.');
    });
  }

  turnOff(deleteOnline: boolean) {
    return this.run(async () => {
      if (deleteOnline) await this.keys.removeOnline(this.uid());
      else await this.keys.forget(this.uid());
      this.step.set('closed');
    });
  }

  // The online photos cannot be read without the password, so they are removed
  startOver() {
    return this.run(async () => {
      await this.keys.removeOnline(this.uid());
      this.step.set('create');
    });
  }

  private async run(action: () => Promise<void>) {
    this.busy.set(true);
    this.error.set('');
    try {
      await action();
    } catch (error) {
      if (error instanceof WrongPassword) this.error.set('Wrong photo password.');
      else {
        console.error(error);
        this.error.set('Something went wrong. Check your connection.');
      }
    }
    this.busy.set(false);
  }
}