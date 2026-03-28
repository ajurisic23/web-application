import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { KolekcijeService } from '../../servisi/kolekcije.service';
import { Router } from '@angular/router';
import { AutentifikacijaService } from '../../servisi/autentifikacija.service';
import { KonfiguratorService } from '../../servisi/konfigurator.service';
@Component({
  selector: 'app-moje-kolekcije',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './moje-kolekcije.html',
  styleUrls: ['./moje-kolekcije.scss'],
})
export class MojeKolekcijeComponent implements OnInit {
  private kolServis = inject(KolekcijeService);
  public auth = inject(AutentifikacijaService);
  public konf = inject(KonfiguratorService);
  public serverUrl = this.konf.value.restServis;
  private router = inject(Router);
  public kolekcije: any[] = [];
  public poruka: string = '';
  public ucitavanje: boolean = true;
  public jePrijavljen: boolean = false;

  public trenutnaStranica: number = 1;
  public ukupnoStranica: number = 1;

  public noviNaziv: string = '';
  public noviOpis: string = '';
  public jePrivatna: boolean = false;
  private odabranaSlika: File | null = null;

  ngOnInit() {
    if (this.auth.uloga < 1) {
      this.router.navigate(['/prijava']);
      return;
    }
    this.prikazVlastitihKolekcija(1);
  }
  otvoriKolekciju(id: number) {
    this.router.navigate(['/kolekcija', id]);
  }
  prikazVlastitihKolekcija(stranica: number) {
    this.ucitavanje = true;
    this.poruka = '';
    this.kolekcije = [];
    this.kolServis.dohvatiVlastiteKolekcije(stranica).subscribe({
      next: (podaci) => {
        this.kolekcije = podaci.kolekcije || [];
        this.trenutnaStranica = podaci.trenutna_stranica;
        this.ukupnoStranica = podaci.ukupno_stranica;
        this.ucitavanje = false;
      },
      error: (err) => {
        this.kolekcije = [];
        this.poruka =
          err.status === 403
            ? 'Morate biti prijavljeni da biste vidjeli svoje kolekcije.'
            : 'Greška pri dohvaćanju kolekcija.';
        this.ucitavanje = false;
      },
    });
  }

  naPromjenuSlike(event: any) {
    this.odabranaSlika = event.target.files[0];
  }

  rukujKreiranjemKolekcije() {
    const formData = new FormData();
    formData.append('naziv', this.noviNaziv);
    formData.append('opis', this.noviOpis);
    formData.append('privatna', this.jePrivatna ? '1' : '0');

    if (this.odabranaSlika) {
      formData.append('slika_datoteka', this.odabranaSlika);
    }

    this.kolServis.kreirajKolekciju(formData).subscribe({
      next: () => {
        this.poruka = 'Uspješno kreirana kolekcija';
        this.resetirajFormu();
        this.prikazVlastitihKolekcija(1);
      },
      error: () => {
        this.poruka = 'Greška pri kreiranju kolekcije';
      },
    });
  }

  private resetirajFormu() {
    this.noviNaziv = '';
    this.noviOpis = '';
    this.jePrivatna = false;
    this.odabranaSlika = null;
  }

  dajPutnjuSlike(putanja: string): string {
    if (!putanja) return 'assets/default.jpg';
    const baseUrl = this.serverUrl;
    return baseUrl + putanja;
  }

  naPromjenuSlikeUredi(event: any, kolekcijaId: number) {
    const datoteka = event.target.files[0];
    if (datoteka) {
      this.kolServis.azurirajSlikuKolekcije(kolekcijaId, datoteka).subscribe({
        next: (odgovor) => {
          this.poruka = 'Slika kolekcije uspješno ažurirana!';
          const indeks = this.kolekcije.findIndex((k) => k.id === kolekcijaId);
          if (indeks !== -1) {
            this.kolekcije[indeks].putanja_slike = odgovor.novaPutanja;
          }
        },
        error: (err) => {
          this.poruka = 'Greška pri ažuriranju slike.';
          console.error(err);
        },
      });
    }
  }
}
