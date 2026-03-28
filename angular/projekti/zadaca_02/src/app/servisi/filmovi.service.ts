import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { KolekcijeService } from './kolekcije.service';
import { KonfiguratorService } from './konfigurator.service';

@Injectable({ providedIn: 'root' })
export class FilmoviService {
  private http = inject(HttpClient);
  private kolServis = inject(KolekcijeService);
  public konf = inject(KonfiguratorService);
  get restServisUrl() {
    return this.konf.value.restServis;
  }
  pretraziFilmove(upit: string, stranica: number) {
    const url = `${this.kolServis.restServisUrl}/tmdb/filmovi?stranica=${stranica}&trazi=${upit}`;
    return this.http.get<any>(url, { withCredentials: true });
  }

  dodajUKolekciju(kolekcijaId: number, film: any) {
    const url = `${this.restServisUrl}/kolekcije/${kolekcijaId}/sadrzaj`;
    return this.http.post(url, film, { withCredentials: true });
  }
  dajMetapodatke(tmdbId: number) {
    return this.http.get<any>(
      `${this.restServisUrl}/kolekcije/meta/${tmdbId}`,
      { withCredentials: true }
    );
  }
}
