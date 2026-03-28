import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { KorisnikService } from '../../servisi/korisnik.service';
import { AutentifikacijaService } from '../../servisi/autentifikacija.service';

@Component({
  selector: 'app-korisnici',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './korisnici.html',
  styleUrls: ['./korisnici.scss'],
})
export class KorisniciComponent implements OnInit {
  private korisnikServis = inject(KorisnikService);
  private auth = inject(AutentifikacijaService);
  private router = inject(Router);

  public korisnici: any[] = [];
  public poruka: string = '';
  public uloge: any = { 1: 'Korisnik', 2: 'Moderator', 3: 'Administrator' };

  ngOnInit() {
    if (this.auth.uloga !== 3) {
      this.router.navigate(['/']);
      return;
    }
    this.ucitajKorisnike();
  }

  ucitajKorisnike() {
    this.korisnikServis.dohvatiSveKorisnike().subscribe({
      next: (podaci) => {
        this.korisnici = podaci;
      },
      error: (err) => {
        this.poruka =
          err.status === 403
            ? 'Niste autorizirani!'
            : 'Greška pri dohvatu: ' + err.message;
      },
    });
  }

  promijeniStatus(korime: string, trenutniStatus: number) {
    const noviStatus = trenutniStatus === 1 ? 0 : 1;
    this.korisnikServis
      .azurirajKorisnika(korime, { blokiran: noviStatus })
      .subscribe({
        next: () => this.ucitajKorisnike(),
        error: (err) => alert('Greška: ' + err.error?.greska),
      });
  }

  promijeniUlogu(korime: string, event: any) {
    const novaUloga = parseInt(event.target.value);
    this.korisnikServis
      .azurirajKorisnika(korime, { tip_korisnika_id: novaUloga })
      .subscribe({
        next: () => this.ucitajKorisnike(),
        error: (err) => alert('Greška: ' + err.error?.greska),
      });
  }
}
