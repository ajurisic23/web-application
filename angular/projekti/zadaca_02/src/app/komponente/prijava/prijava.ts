import { Component, inject } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { AutentifikacijaService } from '../../servisi/autentifikacija.service';
import { Router } from '@angular/router';
import { ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-prijava',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './prijava.html',
  styleUrls: ['./prijava.scss'],
})
export class PrijavaComponent {
  private auth = inject(AutentifikacijaService);
  private router = inject(Router);
  public poruka: string = '';
  public uspjehPoruka: string = '';
  private route = inject(ActivatedRoute);

  ngOnInit() {
    if (this.auth.uloga > 0) {
      this.router.navigate(['/']);
    }

    this.route.queryParams.subscribe((params) => {
      if (params['aktiviran'] === 'true') {
        this.uspjehPoruka =
          'Račun uspješno aktiviran! Sada se možete prijaviti.';
      }
    });
  }

  prijaviKorisnika(forma: NgForm) {
    this.poruka = '';
    this.uspjehPoruka = '';
    if (forma.invalid) {
      this.poruka = 'Korisničko ime i lozinka ne mogu biti prazni!';
      return;
    }

    const korime = forma.value.korime;
    const lozinka = forma.value.lozinka;

    if (!korime || korime === '') {
      this.poruka = 'Korisničko ime ne može biti prazno!';
      return;
    }

    if (!lozinka || lozinka === '') {
      this.poruka = 'Lozinka ne može biti prazna!';
      return;
    }
    this.auth.prijaviSe(korime, lozinka).subscribe({
      next: (odgovor) => {
        console.log('KOMPLETAN ODGOVOR BACKENDA:', odgovor);
        if (odgovor.status === 'uspjeh') {
          this.auth.postaviUlogu(odgovor.tip_korisnika_id, odgovor.id);
          this.router.navigate(['/pocetna']);
        }
      },
      error: (err) => {
        if (err.status === 401 && err.error?.greska?.includes('aktiviran')) {
          this.auth.korimeZaAktivaciju = korime;
          this.router.navigate(['/aktivacija']);
        } else if (err.status === 403) {
          this.poruka = 'Vaš račun je blokiran. Obratite se administratoru.';
        } else if (err.status === 404) {
          this.poruka = 'Korisničko ime ne postoji!';
        } else {
          this.poruka = err.error?.greska || 'Krivi podaci za prijavu!';
        }
      },
    });
  }
}
