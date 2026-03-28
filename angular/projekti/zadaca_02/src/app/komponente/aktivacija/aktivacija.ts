import { Component, inject } from '@angular/core';
import { AutentifikacijaService } from '../../servisi/autentifikacija.service';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
@Component({
  selector: 'app-aktivacija',
  imports: [FormsModule, CommonModule],
  templateUrl: './aktivacija.html',
  styleUrl: './aktivacija.scss',
})
export class Aktivacija {
  public kod: string = '';
  public greska: string = '';
  public auth = inject(AutentifikacijaService);
  private router = inject(Router);

  ngOnInit() {
    if (!this.auth.korimeZaAktivaciju) {
      this.router.navigate(['/']);
    }
  }
  potvrdi() {
    const cistiKod = this.kod.trim();
    if (!cistiKod) {
      this.greska = 'Molimo unesite kod.';
      return;
    }

    this.auth.aktiviraj(cistiKod).subscribe({
      next: () => {
        this.router.navigate(['/prijava'], {
          queryParams: { aktiviran: 'true' },
        });
      },
      error: (err) => {
        this.greska = err.error?.greska || 'Neispravan kod!';
      },
    });
  }
}
