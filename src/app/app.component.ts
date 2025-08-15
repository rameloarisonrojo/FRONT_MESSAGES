import { Component } from '@angular/core';
import { MessagesComponent } from './components/messages/messages.component';

@Component({
  selector: 'app-root',
  imports: [ MessagesComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  title = 'front-messages';
}
