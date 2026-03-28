import { Component, HostListener, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NavigacijaComponent } from './komponente/navigacija/navigacija';
@Component({
  selector: 'app-root',
  imports: [RouterOutlet, NavigacijaComponent],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  prikaziGumb = false;
  protected readonly title = signal('zadaca_02');

  @HostListener('window:scroll')
  provjeriSkrol() {
    this.prikaziGumb = window.scrollY > 300;
  }

  skrolajNaVrh() {
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  }
}
