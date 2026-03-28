import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { FilmoviService } from '../../servisi/filmovi.service';
import { KolekcijeService } from '../../servisi/kolekcije.service';

@Component({
  selector: 'app-filmovi-pretraživanje',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './filmovi-pretrazivanje.html',
  styleUrls: ['./filmovi-pretrazivanje.scss'],
})
export class FilmoviPretrazivanjeComponent {
  private filmoviService = inject(FilmoviService);
  private kolServis = inject(KolekcijeService);
  public filmovi: any[] = [];
  public filter: string = '';
  public poruka: string = '';
  public stranicenje = { trenutna: 1, ukupno: 1 };
  public mojeKolekcije: any[] = [];
  public odabraneKolekcije: { [key: number]: number } = {};

  ngOnInit() {
    this.kolServis.dohvatiSveVlastiteBezStranicenja().subscribe({
      next: (podaci) => {
        this.mojeKolekcije = podaci;
      },
      error: (err) => {
        console.error('Greška pri dohvaćanju kolekcija:', err);
      },
    });
  }

  trazi(stranica: number = 1) {
    if (!this.filter || this.filter.trim().length < 1) {
      this.filmovi = [];
      this.stranicenje = { trenutna: 1, ukupno: 1 };
      return;
    }

    this.filmoviService.pretraziFilmove(this.filter, stranica).subscribe({
      next: (podaci) => {
        this.filmovi = podaci.results;
        this.stranicenje.trenutna = podaci.page;
        this.stranicenje.ukupno = podaci.total_pages;
      },
      error: (err) => {
        this.poruka =
          err.status === 401 ? 'Prijavite se!' : 'Greška u dohvatu!';
      },
    });
  }

  dodajUStvarnuBazu(film: any) {
    const kolekcijaId = this.odabraneKolekcije[film.id];
    if (!kolekcijaId) {
      this.poruka = 'Molimo odaberite kolekciju!';
      return;
    }
    this.filmoviService.dodajUKolekciju(kolekcijaId, film).subscribe({
      next: () => (this.poruka = `Film "${film.title}" dodan u kolekciju!`),
      error: (err) =>
        (this.poruka = err.error?.greska || 'Greška pri dodavanju!'),
    });
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  }
}
