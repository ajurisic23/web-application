import { Component, inject } from '@angular/core';
import { AutentifikacijaService } from '../../servisi/autentifikacija.service';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-navigacija',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './navigacija.html',
  styleUrls: ['./navigacija.scss'],
})
export class NavigacijaComponent {
  public auth = inject(AutentifikacijaService);
  private router = inject(Router);

  odjava() {
    this.auth.odjava();
  }
}
