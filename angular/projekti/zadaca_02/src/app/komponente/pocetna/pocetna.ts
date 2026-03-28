import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { KolekcijeService } from '../../servisi/kolekcije.service';
import { AutentifikacijaService } from '../../servisi/autentifikacija.service';
import { Router, RouterLink } from '@angular/router';
@Component({
  selector: 'app-pocetna',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './pocetna.html',
  styleUrls: ['./pocetna.scss'],
})
export class PocetnaComponent implements OnInit {
  private kolekcijeService = inject(KolekcijeService);
  public auth = inject(KolekcijeService);
  public kolekcije: any[] = [];
  public stranicenje: any = null;
  public poruka: string = '';
  public ucitavanje: boolean = true;
  private router = inject(Router);
  ngOnInit() {
    this.ucitajKolekcije(1);
  }

  ucitajKolekcije(stranica: number) {
    this.ucitavanje = true;
    this.kolekcijeService.dohvatiJavneKolekcije(stranica).subscribe({
      next: (podaci) => {
        this.kolekcije = podaci.kolekcije;
        this.stranicenje = {
          trenutna: podaci.trenutna_stranica,
          ukupno: podaci.ukupno_stranica,
          nizStranica: Array.from(
            { length: podaci.ukupno_stranica },
            (_, i) => i + 1
          ),
        };
        this.ucitavanje = false;
      },
      error: (err) => {
        this.poruka = 'Greška pri dohvaćanju kolekcija.';
        this.ucitavanje = false;
      },
    });
  }

  otvoriKolekciju(id: number) {
    this.router.navigate(['/kolekcija', id]);
  }
}
