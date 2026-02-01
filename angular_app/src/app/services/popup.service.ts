import { Injectable } from "@angular/core";

declare var window: any;

@Injectable({ providedIn: 'root' })
export class PopupService {
  openPopup() {
    window.require('electron')
      .ipcRenderer
      .invoke('open-popup');
  }
}
