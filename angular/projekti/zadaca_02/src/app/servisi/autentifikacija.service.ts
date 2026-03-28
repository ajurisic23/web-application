import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { KonfiguratorService } from './konfigurator.service';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root',
})
export class AutentifikacijaService {
  private http = inject(HttpClient);
  private konf = inject(KonfiguratorService);
  private router = inject(Router);

  public uloga: number = 0;
  public korisnikId: number | null = null;
  constructor() {
    const spremljenaUloga = localStorage.getItem('uloga');
    const spremljenId = localStorage.getItem('korisnikId');
    if (spremljenaUloga) {
      this.uloga = parseInt(spremljenaUloga);
    } else {
      this.uloga = 0;
    }
    if (spremljenId) {
      this.korisnikId = parseInt(spremljenId);
    } else {
      this.korisnikId = 0;
    }

    this.provjeriStatusSesije();
  }

  private provjeriStatusSesije() {
    const url = `${this.konf.value.restServis}/korisnici/trenutni`;

    this.http.get<any>(url, { withCredentials: true }).subscribe({
      next: (odgovor) => {
        this.postaviUlogu(odgovor.tip_korisnika_id, odgovor.id);
      },
      error: () => {
        this.uloga = 0;
        localStorage.removeItem('uloga');
        localStorage.removeItem('korisnikId');
      },
    });
  }

  public korimeZaAktivaciju: string = '';

  aktiviraj(kod: string) {
    const url = `${this.konf.value.restServis}/aktivacijaRacuna?korime=${this.korimeZaAktivaciju}&kod=${kod}`;
    return this.http.get<any>(url);
  }
  prijaviSe(korime: string, lozinka: string) {
    const url = `${this.konf.value.restServis}/korisnici/${korime}/prijava`;
    return this.http.post<any>(url, { lozinka }, { withCredentials: true });
  }

  postaviUlogu(novaUloga: number, id?: number) {
    this.uloga = novaUloga;
    localStorage.setItem('uloga', novaUloga.toString());
    if (id !== undefined && id !== null) {
      localStorage.setItem('korisnikId', id.toString());
      console.log('ID USPIJEŠNO SPREMLJEN U LOCAL STORAGE:', id);
    } else {
      console.warn('Upozorenje: ID nije stigao do servisa!');
    }
  }

  odjava() {
    const url = `${this.konf.value.restServis}/korisnici/odjava`;
    this.uloga = 0;
    localStorage.removeItem('uloga');
    localStorage.removeItem('korisnikId');
    this.http.get<any>(url, { withCredentials: true }).subscribe({
      next: () => {
        this.router.navigate(['/']);
      },
      error: () => {
        this.router.navigate(['/']);
      },
    });
  }

  registrirajSe(korisnik: any) {
    const url = `${this.konf.value.restServis}/korisnici`;
    return this.http.post<any>(url, korisnik, { withCredentials: true });
  }
}
