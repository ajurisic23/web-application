import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { KolekcijeService } from '../../servisi/kolekcije.service';
import { CommonModule } from '@angular/common';
import { FilmoviService } from '../../servisi/filmovi.service';
import { FormsModule } from '@angular/forms';
@Component({
  selector: 'app-sadrzaj-kolekcije',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './sadrzaj-kolekcije-component.html',
  styleUrls: ['./sadrzaj-kolekcije-component.scss'],
})
export class SadrzajKolekcijeComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private kolServis = inject(KolekcijeService);
  private router = inject(Router);
  private filmServis = inject(FilmoviService);
  public filmovi: any[] = [];
  public kolekcijaId: number | null = null;
  prosiri = new Set<number>();
  public prikaziGumbZaBrisanje: boolean = false;
  public jePrivatna: number = 0;
  public pojamZaPretragu: string = '';
  private originalniFilmovi: any[] = [];
  public jePrijavljen: boolean = false;
  toggleOpis(id: number) {
    if (this.prosiri.has(id)) {
      this.prosiri.delete(id);
    } else {
      this.prosiri.add(id);
    }
  }

  ngOnInit() {
    const mojIdStr = localStorage.getItem('korisnikId');
    if (mojIdStr) {
      this.jePrijavljen = true;
    } else {
      this.jePrijavljen = false;
    }
    const mojId = mojIdStr ? parseInt(mojIdStr) : null;
    const idIzRute = this.route.snapshot.paramMap.get('id');

    if (idIzRute) {
      this.kolekcijaId = parseInt(idIzRute);
      this.kolServis
        .dohvatiSadrzajKolekcije(this.kolekcijaId)
        .subscribe((odgovor: any) => {
          this.filmovi = odgovor.filmovi;
          this.originalniFilmovi = [...odgovor.filmovi];
          this.jePrivatna = odgovor.privatna;
          if (mojId && odgovor.vlasnik_id === mojId) {
            this.prikaziGumbZaBrisanje = true;
          } else {
            this.prikaziGumbZaBrisanje = false;
          }
        });
    }
  }
  nazad() {
    window.history.back();
  }

  pretraziSadrzaj() {
    if (!this.pojamZaPretragu || this.pojamZaPretragu.trim().length < 3) {
      this.filmovi = [...this.originalniFilmovi];
      return;
    }

    this.kolServis
      .dohvatiSadrzajKolekcije(this.kolekcijaId!, this.pojamZaPretragu)
      .subscribe((odgovor: any) => {
        this.filmovi = odgovor.filmovi;
      });
  }
  prikaziMetapodatke(film: any) {
    console.log('Podaci o filmu na koji je kliknuto:', film);
    if (film.metaPodaci) {
      film.prikaziMeta = !film.prikaziMeta;
      return;
    }

    this.filmServis.dajMetapodatke(film.id).subscribe({
      next: (podaci: any) => {
        film.metaPodaci = podaci;
        film.prikaziMeta = true;
      },
      error: (err: any) => {
        console.error('Greška pri dohvatu meta podataka', err);
      },
    });
  }
  dohvatiSadrzaj(id: number) {
    this.kolServis.dohvatiSadrzajKolekcije(id).subscribe((podaci) => {
      this.filmovi = podaci;
    });
  }

  ukloniFilm(filmId: number) {
    if (!filmId) {
      console.error('Greška: filmId je undefined!');
      return;
    }
    if (
      this.kolekcijaId &&
      confirm('Jeste li sigurni da želite ukloniti ovaj film iz kolekcije?')
    ) {
      this.kolServis.obrisiFilmIzKolekcije(this.kolekcijaId, filmId).subscribe({
        next: () => {
          this.filmovi = this.filmovi.filter((f) => f.id !== filmId);
          this.originalniFilmovi = this.originalniFilmovi.filter(
            (f) => f.id !== filmId
          );
        },
        error: (err) => {
          alert(
            'Greška pri brisanju: ' + (err.error?.greska || 'Pokušajte ponovo.')
          );
        },
      });
    }
  }

  promijeniStatus() {
    if (this.kolekcijaId) {
      const noviStatus = this.jePrivatna === 1 ? 0 : 1;

      this.kolServis
        .promijeniPrivatnost(this.kolekcijaId, noviStatus)
        .subscribe({
          next: (odgovor) => {
            this.jePrivatna = odgovor.privatna;
            alert(
              this.jePrivatna === 1
                ? 'Kolekcija je sada PRIVATNA'
                : 'Kolekcija je sada JAVNA'
            );
          },
          error: (err) => alert('Greška: ' + err.error.greska),
        });
    }
  }
}
