import { Component, ElementRef, ViewChild, ChangeDetectorRef, NgZone, OnInit } from '@angular/core';
import { PopupService } from './services/popup.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent implements OnInit {
  @ViewChild('mainVideo') mainVideo!: ElementRef<HTMLVideoElement>;

  private pipWindow: Window | null = null;

  private electronSocket: WebSocket | null = null;

  public pipMessage: string = '';
  public electronMessage: string = '';

  constructor(
    private cdr: ChangeDetectorRef,
    private ngZone: NgZone,
    private popupService: PopupService
  ) {}

  ngOnInit(): void {
    this.websocketToElectron();
  }
  
  // document pip code
  public async openDocumentPiP() {
    // Feature check
    const docPiP = (window as any).documentPictureInPicture;
    if (!docPiP) {
      alert('Document Picture-in-Picture not supported in this browser');
      return;
    }

    // Open PiP window
    this.pipWindow = await docPiP.requestWindow({
      width: 420,
      height: 300
    });

    const pipDoc = this.pipWindow?.document;

    // Basic styles
    pipDoc && (
    pipDoc.head.innerHTML = `
      <style>
        body {
          margin: 0;
          background: #111;
          color: white;
          font-family: Arial, sans-serif;
        }
        .container {
          display: flex;
          flex-direction: column;
          height: 100vh;
        }
        video {
          width: 100%;
          height: 180px;
          background: black;
        }
        .controls {
          padding: 10px;
          background: #222;
        }
        input {
          width: 100%;
          padding: 6px;
          margin-bottom: 6px;
          border-radius: 4px;
          border: none;
        }
        button {
          width: 100%;
          padding: 6px;
          background: #1e90ff;
          color: white;
          border: none;
          border-radius: 4px;
          cursor: pointer;
        }
      </style>
    `);

    // Layout
    pipDoc &&
    (pipDoc.body.innerHTML = `
      <div class="container">
        <video id="pipVideo" autoplay muted></video>

        <div class="controls">
          <input id="textInput" placeholder="Type something..." />
          <button id="sendBtn">Send</button>
        </div>
      </div>
    `);

    // Input + button logic
    const input = pipDoc.getElementById('textInput') as HTMLInputElement;
    const button = pipDoc.getElementById('sendBtn') as HTMLButtonElement;

    button.addEventListener('click', () => {
      this.ngZone.run(() => {
        this.pipMessage = input.value;
        this.cdr.detectChanges();
      });
    });

    // Cleanup
    this.pipWindow?.addEventListener('pagehide', () => {
      this.pipWindow = null;
    });
  }

  // electron multiple popup code
 

  public websocketToElectron() {
    this.electronSocket = new WebSocket('ws://localhost:3333');

    this.electronSocket.onopen = () => {
      console.log('Connected to Electron WebSocket');
    };

    this.electronSocket.onerror = () => {
      console.log('App not found. Opening via protocol...');
      window.location.href = 'ruturajhello://open';

      setTimeout(() => {
        this.websocketToElectron();
      }, 2500);
    };

    this.electronSocket.onmessage = (event) => {
      console.log('WS message received:', event.data);
      this.ngZone.run(() => {
        this.electronMessage = event.data;
        this.cdr.detectChanges();
      });
    };
  }

  public downloadDesktopApp() {
    window.location.href = '/assets/desktop/PopupApp.exe';
  }

  public sendToElectron(command: string) {
    if (this.electronSocket && this.electronSocket.readyState === WebSocket.OPEN) {
      console.log('Sending command to Electron:', command);
      this.electronSocket.send(command);
    } else {
      console.error('WebSocket is not connected. Trying to reconnect...');
      this.websocketToElectron();
    }
  }

  // sample text command below

  /*
    // 1. Create window
    var tempWin = new BrowserWindow({
      width: 400,
      height: 250,
      webPreferences: { nodeIntegration: true, contextIsolation: false }
    });

    var html = `
      <html>
        <body>
          <input id="msg" placeholder="Type here...">
          <button id="send">Send</button>
          <script>
            const { ipcRenderer } = require('electron');
            document.getElementById('send').onclick = () => {
              ipcRenderer.send('popup-reply', document.getElementById('msg').value);
            };
          </script>
        </body>
      </html>
    `;

    tempWin.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(html));

    // 2. The Handler function
    var replyHandler = (event, arg) => {
      wss.clients.forEach(client => {
        if (client.readyState === 1) client.send('Response: ' + arg);
      });
    };

    // 3. Use .on() so it works for MULTIPLE clicks
    ipcMain.on('popup-reply', replyHandler);

    // 4. IMPORTANT CLEANUP
    // When the window is closed, we MUST remove the listener 
    // so it doesn't stay alive in the background.
    tempWin.on('closed', () => {
      ipcMain.removeListener('popup-reply', replyHandler);
      tempWin = null;
      console.log("Cleanup: Listener removed.");
    });
  */
}


