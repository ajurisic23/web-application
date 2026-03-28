import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { KonfiguratorService } from './konfigurator.service';
@Injectable({ providedIn: 'root' })
export class KolekcijeService {
  private http = inject(HttpClient);
  public konf = inject(KonfiguratorService);
  get restServisUrl() {
    return this.konf.value.restServis;
  }
  dohvatiJavneKolekcije(stranica: number) {
    const url = `${this.konf.value.restServis}/kolekcije/javne?stranica=${stranica}`;
    return this.http.get<any>(url);
  }

  dohvatiVlastiteKolekcije(stranica: number) {
    const url = `${this.restServisUrl}/kolekcije/vlastite?stranica=${stranica}`;

    return this.http.get<any>(url, { withCredentials: true });
  }

  kreirajKolekciju(podaci: FormData) {
    const url = `${this.restServisUrl}/kolekcije`;
    return this.http.post<any>(url, podaci, { withCredentials: true });
  }
  dohvatiSadrzajKolekcije(id: number, trazi: string = '') {
    const url = `${this.restServisUrl}/kolekcije/${id}/sadrzaj${
      trazi ? '?trazi=' + trazi : ''
    }`;
    return this.http.get<any>(url, { withCredentials: true });
  }
  dohvatiSveVlastiteBezStranicenja() {
    const url = `${this.restServisUrl}/kolekcije/vlastiteSve`;
    return this.http.get<any[]>(url, { withCredentials: true });
  }

  obrisiFilmIzKolekcije(kolekcijaId: number, filmId: number) {
    return this.http.delete<any>(
      `${this.restServisUrl}/kolekcije/${kolekcijaId}/film/${filmId}`,
      { withCredentials: true }
    );
  }
  promijeniPrivatnost(id: number, privatna: number) {
    const url = `${this.konf.value.restServis}/kolekcije/${id}/privatnost`;
    return this.http.put<any>(
      url,
      { privatna: privatna },
      { withCredentials: true }
    );
  }
  azurirajSlikuKolekcije(id: number, datoteka: File) {
    const formData = new FormData();
    formData.append('slika_datoteka', datoteka);
    const url = `${this.restServisUrl}/kolekcije/${id}/slika`;
    return this.http.put<any>(url, formData, { withCredentials: true });
  }
}
