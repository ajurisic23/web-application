import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { KonfiguratorService } from './konfigurator.service';

@Injectable({ providedIn: 'root' })
export class KorisnikService {
  private http = inject(HttpClient);
  private konf = inject(KonfiguratorService);

  get restUrl() {
    return this.konf.value.restServis;
  }

  dohvatiSveKorisnike() {
    return this.http.get<any[]>(`${this.restUrl}/korisnici`, {
      withCredentials: true,
    });
  }

  azurirajKorisnika(
    korime: string,
    podaci: { blokiran?: number; tip_korisnika_id?: number }
  ) {
    return this.http.put<any>(`${this.restUrl}/korisnici/${korime}`, podaci, {
      withCredentials: true,
    });
  }
}
