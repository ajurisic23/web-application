import { RestKorisnik } from "./restKorisnik.js";
import { RestTMDB } from "./restTMDB.js";
import { Konfiguracija } from "../zajednicko/konfiguracija.js";
import { Application } from "express";
import { RestKolekcija } from "./restKolekcija.js";
export function pripremiPutanjeResursTMDB(
	server: Application,
	konf: Konfiguracija
) {
	let restTMDB = new RestTMDB(konf.dajKonf()["tmdbApiKeyV3"], konf);
	server.get("/api/tmdb/zanr", restTMDB.getZanr.bind(restTMDB));
	server.get("/api/tmdb/filmovi", restTMDB.getFilmovi.bind(restTMDB));
	server.get(
		"/api/tmdb/nasumceFilm",
		restTMDB.dohvatiNasumceFilm.bind(restTMDB)
	);
	server.post("/api/tmdb/dodajFilm", restTMDB.dodajFilm.bind(restTMDB));
	server.get(
		"/api/kolekcije/meta/:tmdbId",
		restTMDB.getFilmMetapodaci.bind(restTMDB)
	);
}

export function pripremiPutanjeResursKorisnika(
	server: Application,
	konf: Konfiguracija
) {
	let restKorisnik = new RestKorisnik();
	server.get("/api/korisnici", restKorisnik.getKorisnici.bind(restKorisnik));
	server.post("/api/korisnici", restKorisnik.postKorisnici.bind(restKorisnik));
	server.put("/api/korisnici", restKorisnik.putKorisnici.bind(restKorisnik));
	server.get(
		"/api/aktivacijaRacuna",
		restKorisnik.getAktivacija.bind(restKorisnik)
	);
	server.get(
		"/api/korisnici/trenutni",
		restKorisnik.getTrenutniKorisnik.bind(restKorisnik)
	);
	server.get("/api/korisnici/odjava", restKorisnik.odjava.bind(restKorisnik));

	server.post(
		"/api/korisnici/:korime/prijava",
		restKorisnik.getKorisnikPrijava.bind(restKorisnik)
	);
	server.delete(
		"/api/korisnici",
		restKorisnik.deleteKorisnici.bind(restKorisnik)
	);

	server.get(
		"/api/korisnici/:korime",
		restKorisnik.getKorisnik.bind(restKorisnik)
	);

	server.post(
		"/api/korisnici/:korime",
		restKorisnik.postKorisnik.bind(restKorisnik)
	);
	server.put(
		"/api/korisnici/:korime",
		restKorisnik.putKorisnik.bind(restKorisnik)
	);
	server.delete(
		"/api/korisnici/:korime",
		restKorisnik.deleteKorisnik.bind(restKorisnik)
	);
}

export function pripremiPutanjeResursKolekcija(
	server: Application,
	konf: Konfiguracija
) {
	let restKolekcija = new RestKolekcija(konf);

	server.post(
		"/api/kolekcije",
		restKolekcija.postKolekcija.bind(restKolekcija)
	);
	server.get(
		"/api/kolekcije/javne",
		restKolekcija.getJavneKolekcije.bind(restKolekcija)
	);

	server.get(
		"/api/kolekcije/vlastite",
		restKolekcija.getMojeKolekcije.bind(restKolekcija)
	);

	server.get(
		"/api/kolekcije/:id/sadrzaj",
		restKolekcija.getSadrzajKolekcije.bind(restKolekcija)
	);
	server.post(
		"/api/kolekcije/:id/sadrzaj",
		restKolekcija.postDodajFilm.bind(restKolekcija)
	);
	server.get(
		"/api/kolekcije/vlastiteSve",
		restKolekcija.getSveMojeKolekcije.bind(restKolekcija)
	);

	server.delete("/api/kolekcije/:kid/film/:fid", (zahtjev, odgovor) => {
		restKolekcija.deleteFilmIzKolekcije(zahtjev, odgovor);
	});
	server.put(
		"/api/kolekcije/:id/privatnost",
		restKolekcija.putKolekcijaPrivatnost.bind(restKolekcija)
	);
	server.put(
		"/api/kolekcije/:id/slika",
		restKolekcija.putSlika.bind(restKolekcija)
	);
}
