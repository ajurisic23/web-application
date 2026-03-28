import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { AutentifikacijaService } from '../../servisi/autentifikacija.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-registracija',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './registracija.html',
  styleUrls: ['./registracija.scss'],
})
export class RegistracijaComponent {
  private authService = inject(AutentifikacijaService);
  private router = inject(Router);

  public poruka: string = '';

  registriraj(forma: NgForm) {
    const podaci = forma.value;
    this.poruka = '';

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const telefonRegex = /^\+?\d{6,}$/;
    const imePrezimeRegex = /^[A-Za-zČčĆćŠšŽžĐđ]*$/;
    const dobRegex = /^\d+$/;
    const adresaRegex = /^(?=.*[a-zA-Z])(?=.*\d).*$/;

    if (!podaci.email || podaci.email.trim() === '') {
      this.poruka = 'Email je obavezno polje!';
      return;
    }
    if (!emailRegex.test(podaci.email.trim())) {
      this.poruka = 'Nevaljan format e-mail adrese!';
      return;
    }

    if (!podaci.korime || podaci.korime.trim().length === 0) {
      this.poruka = 'Korisničko ime je obavezno polje!';
      return;
    }

    if (!podaci.lozinka || podaci.lozinka.length === 0) {
      this.poruka = 'Lozinka je obavezno polje!';
      return;
    }

    if (podaci.ime && !imePrezimeRegex.test(podaci.ime.trim())) {
      this.poruka = 'Ime smije sadržavati samo slova!';
      return;
    }

    if (podaci.prezime && !imePrezimeRegex.test(podaci.prezime.trim())) {
      this.poruka = 'Prezime smije sadržavati samo slova!';
      return;
    }

    if (podaci.telefon && !telefonRegex.test(podaci.telefon.trim())) {
      this.poruka = 'Telefon mora sadržavati minimalno 6 znamenki';
      return;
    }

    if (podaci.adresa && !adresaRegex.test(podaci.adresa.trim())) {
      this.poruka = 'Adresa mora sadržavati i slova i brojeve!';
      return;
    }

    if (podaci.dob && !dobRegex.test(podaci.dob.trim())) {
      this.poruka = 'Dob mora biti unesena kao broj!';
      return;
    }

    const tijeloZaSlanje = {
      ime: podaci.ime?.trim() || null,
      prezime: podaci.prezime?.trim() || null,
      lozinka: podaci.lozinka,
      email: podaci.email.trim(),
      korime: podaci.korime.trim(),
      adresa: podaci.adresa?.trim() || null,
      telefon: podaci.telefon?.trim() || null,
      dob: podaci.dob?.trim() || null,
    };

    this.authService.registrirajSe(tijeloZaSlanje).subscribe({
      next: (odgovor) => {
        if (odgovor.status === 'uspjeh') {
          this.poruka =
            'Registracija uspješna! Poslali smo vam aktivacijski kod na e-mail. Molimo aktivirajte račun prije prijave.';
          forma.reset();
          setTimeout(() => {
            this.router.navigate(['/prijava']);
          }, 5000);
        }
      },
      error: (err) => {
        this.poruka = `Greška: ${
          err.error?.greska || 'Došlo je do pogreške na poslužitelju.'
        }`;
      },
    });
  }
}
