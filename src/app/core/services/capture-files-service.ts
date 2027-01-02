import { Injectable } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import { Directory, Filesystem } from '@capacitor/filesystem';

// The names given by Capacitor to the shots of "Take a photo"
const CAPTURE = /^JPEG_\d{8}_\d{6}_.*\.jpg$/;

// On Android every shot stays in the private folder of the app: nobody else removes it
@Injectable({ providedIn: 'root' })
export class CaptureFilesService {
  // Replaced in the tests
  files: Pick<typeof Filesystem, 'readdir' | 'deleteFile'> = Filesystem;
  native = () => Capacitor.getPlatform() === 'android';

  async clear(): Promise<void> {
    if (!this.native()) return;
    const directory = Directory.External;
    try {
      const { files } = await this.files.readdir({ path: 'Pictures', directory });
      for (const { name } of files.filter((file) => CAPTURE.test(file.name))) {
        await this.files.deleteFile({ path: `Pictures/${name}`, directory });
      }
    } catch (error) {
      console.warn(error); // no folder yet, or not readable: the photo is used anyway
    }
  }
}