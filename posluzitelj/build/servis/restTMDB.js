import { dajNasumceBroj } from "../zajednicko/kodovi.js";
import { TMDBklijent } from "./klijentTMDB.js";
export class RestTMDB {
    tmdbKlijent;
    konf;
    constructor(api_kljuc, konf) {
        this.konf = konf;
        this.tmdbKlijent = new TMDBklijent(api_kljuc);
        console.log(api_kljuc);
        this.tmdbKlijent
            .dohvatiFilm(500)
            .then((podaci) => {
            if (podaci.status_code == 7) {
                console.log("Servis TMDB ne vraća podatke. Provjerite API ključ!");
            }
            else {
                console.log("Servis TMDB vraća podatke!");
            }
        })
            .catch(console.log);
    }
    getZanr(zahtjev, odgovor) {
        console.log(this);
        this.tmdbKlijent
            .dohvatiZanrove()
            .then((zanrovi) => {
            odgovor.type("application/json");
            odgovor.json(zanrovi);
        })
            .catch((greska) => {
            odgovor.json(greska);
        });
    }
    getFilmovi(zahtjev, odgovor) {
        console.log(this);
        odgovor.type("application/json");
        let sesija = zahtjev.session;
        if (sesija.korisnik == null) {
            odgovor.status(401);
            odgovor.send({ greska: "Neautoriziran pristup!" });
            return;
        }
        let stranica = zahtjev.query["stranica"];
        let trazi = zahtjev.query["trazi"];
        if (stranica == null ||
            trazi == null ||
            typeof stranica != "string" ||
            typeof trazi != "string") {
            odgovor.status(417);
            odgovor.send({ greska: "neocekivani podaci" });
            return;
        }
        this.tmdbKlijent
            .pretraziFilmovePoNazivu(trazi, parseInt(stranica))
            .then((filmovi) => {
            //console.log(filmovi);
            odgovor.send(filmovi);
        })
            .catch((greska) => {
            odgovor.json(greska);
        });
    }
    async dohvatiNasumceFilm(zahtjev, odgovor) {
        let zanr = zahtjev.query["zanr"] ?? "";
        if (typeof zanr == "string") {
            this.tmdbKlijent
                .pretraziFilmovePoNazivu(zanr, 1)
                .then((filmovi) => {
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
        }
        else {
            odgovor.json({ greska: "fali žanr" });
        }
    }
    async dodajFilm(zahtjev, odgovor) {
        console.log(zahtjev.body);
        odgovor.json({ ok: "OK" });
    }
    async dohvatiMetapodatkeSaTMDB(tmdbId) {
        const kljucevi = this.konf.dajKonf();
        const apiKey = kljucevi["tmdbApiKeyV3"];
        const url = `https://api.themoviedb.org/3/movie/${tmdbId}?api_key=${apiKey}&language=hr-HR`;
        const odgovor = await fetch(url);
        if (!odgovor.ok)
            throw new Error("TMDB API nedostupan");
        const podaci = await odgovor.json();
        return {
            originalni_naslov: podaci.original_title,
            jezik: podaci.original_language,
            trajanje: podaci.runtime ? podaci.runtime + " min" : "Nepoznato",
            budzet: podaci.budget > 0 ? podaci.budget.toLocaleString() + " $" : "Nepoznato",
            popularnost: podaci.popularity,
            status: podaci.status,
            tip: "TMDB Movie Record",
            izvor: "Metapodaci preuzeti putem TMDB API-ja",
        };
    }
    async getFilmMetapodaci(zahtjev, odgovor) {
        odgovor.type("application/json");
        const tmdbId = parseInt(zahtjev.params["tmdbId"]);
        if (isNaN(tmdbId)) {
            return odgovor.status(400).send({ greska: "Nevažeći TMDB ID." });
        }
        try {
            const meta = await this.dohvatiMetapodatkeSaTMDB(tmdbId);
            return odgovor.status(200).send(meta);
        }
        catch (err) {
            console.error("Greška pri dohvaćanju metapodataka:", err);
            return odgovor
                .status(500)
                .send({ greska: "Greška na poslužitelju pri dohvaćanju detalja." });
        }
    }
}
//# sourceMappingURL=restTMDB.js.map