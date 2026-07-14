import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Mqtt } from './services/mqtt.service';
import { ToastComponent } from './components/toast/toast.component';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, ToastComponent],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('newfm');
  constructor(private _mqtt: Mqtt) {
    this._mqtt.start_connction();
  }
}
