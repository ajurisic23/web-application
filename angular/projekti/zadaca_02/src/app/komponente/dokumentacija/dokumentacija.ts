import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { KonfiguratorService } from '../../servisi/konfigurator.service';

@Component({
  selector: 'app-dokumentacija',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dokumentacija.html',
  styleUrls: ['./dokumentacija.scss'],
})
export class Dokumentacija {
  public konf = inject(KonfiguratorService);
  public serverUrl = this.konf.value.restServis;
}
