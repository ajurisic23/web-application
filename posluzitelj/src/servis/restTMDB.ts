import { FilmoviTmdbI, ZanrTmdbI } from "../servisI/tmdbI.js";
import { dajNasumceBroj } from "../zajednicko/kodovi.js";
import { Request, Response } from "express";
import { TMDBklijent } from "./klijentTMDB.js";
import { RWASession } from "../servisI/korisniciI.js";
import { Konfiguracija } from "../zajednicko/konfiguracija.js";
export class RestTMDB {
	private tmdbKlijent: TMDBklijent;
	private konf: Konfiguracija;
	constructor(api_kljuc: string, konf: Konfiguracija) {
		this.konf = konf;
		this.tmdbKlijent = new TMDBklijent(api_kljuc);
		console.log(api_kljuc);

		this.tmdbKlijent
			.dohvatiFilm(500)
			.then((podaci: any) => {
				if (podaci.status_code == 7) {
					console.log("Servis TMDB ne vraća podatke. Provjerite API ključ!");
				} else {
					console.log("Servis TMDB vraća podatke!");
				}
			})
			.catch(console.log);
	}

	getZanr(zahtjev: Request, odgovor: Response) {
		console.log(this);
		this.tmdbKlijent
			.dohvatiZanrove()
			.then((zanrovi: Array<ZanrTmdbI>) => {
				odgovor.type("application/json");
				odgovor.json(zanrovi);
			})
			.catch((greska) => {
				odgovor.json(greska);
			});
	}

	getFilmovi(zahtjev: Request, odgovor: Response) {
		console.log(this);
		odgovor.type("application/json");

		let sesija = zahtjev.session as RWASession;
		if (sesija.korisnik == null) {
			odgovor.status(401);
			odgovor.send({ greska: "Neautoriziran pristup!" });
			return;
		}

		let stranica = zahtjev.query["stranica"];
		let trazi = zahtjev.query["trazi"];

		if (
			stranica == null ||
			trazi == null ||
			typeof stranica != "string" ||
			typeof trazi != "string"
		) {
			odgovor.status(417);
			odgovor.send({ greska: "neocekivani podaci" });
			return;
		}

		this.tmdbKlijent
			.pretraziFilmovePoNazivu(trazi, parseInt(stranica))
			.then((filmovi: FilmoviTmdbI) => {
				//console.log(filmovi);
				odgovor.send(filmovi);
			})
			.catch((greska) => {
				odgovor.json(greska);
			});
	}

	async dohvatiNasumceFilm(zahtjev: Request, odgovor: Response) {
		let zanr = zahtjev.query["zanr"] ?? "";
		if (typeof zanr == "string") {
			this.tmdbKlijent
				.pretraziFilmovePoNazivu(zanr, 1)
				.then((filmovi: FilmoviTmdbI) => {
					//console.log(filmovi);
					let rez = [
						filmovi.results[dajNasumceBroj(0, 20)],
						filmovi.results[dajNasumceBroj(0, 20)],
					];
					odgovor.json(rez);
				})
				.catch((greska) => {
					odgovor.json(greska);
				});
		} else {
			odgovor.json({ greska: "fali žanr" });
		}
	}

	async dodajFilm(zahtjev: Request, odgovor: Response) {
		console.log(zahtjev.body);
		odgovor.json({ ok: "OK" });
	}

	private async dohvatiMetapodatkeSaTMDB(tmdbId: number) {
		const kljucevi = this.konf.dajKonf();
		const apiKey = kljucevi["tmdbApiKeyV3"];
		const url = `https://api.themoviedb.org/3/movie/${tmdbId}?api_key=${apiKey}&language=hr-HR`;
		const odgovor = await fetch(url);
		if (!odgovor.ok) throw new Error("TMDB API nedostupan");

		const podaci: any = await odgovor.json();

		return {
			originalni_naslov: podaci.original_title,
			jezik: podaci.original_language,
			trajanje: podaci.runtime ? podaci.runtime + " min" : "Nepoznato",
			budzet:
				podaci.budget > 0 ? podaci.budget.toLocaleString() + " $" : "Nepoznato",
			popularnost: podaci.popularity,
			status: podaci.status,
			tip: "TMDB Movie Record",
			izvor: "Metapodaci preuzeti putem TMDB API-ja",
		};
	}
	async getFilmMetapodaci(zahtjev: Request, odgovor: Response) {
		odgovor.type("application/json");
		const tmdbId = parseInt(zahtjev.params["tmdbId"] as string);

		if (isNaN(tmdbId)) {
			return odgovor.status(400).send({ greska: "Nevažeći TMDB ID." });
		}

		try {
			const meta = await this.dohvatiMetapodatkeSaTMDB(tmdbId);
			return odgovor.status(200).send(meta);
		} catch (err) {
			console.error("Greška pri dohvaćanju metapodataka:", err);
			return odgovor
				.status(500)
				.send({ greska: "Greška na poslužitelju pri dohvaćanju detalja." });
		}
	}
}
