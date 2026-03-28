import dsPromise from "fs/promises";
export class Konfiguracija {
    konf;
    constructor() {
        this.konf = this.initKonf();
    }
    initKonf() {
        return {
            jwtTajniKljuc: "",
            jwtValjanost: "",
            tajniKljucSesija: "",
            tmdbApiKeyV3: "",
            tmdbApiKeyV4: "",
            stranicaLimit: "",
        };
    }
    dajKonf() {
        return this.konf;
    }
    async ucitajKonfiguraciju() {
        if (process.argv[2] == undefined)
            throw new Error("Nedostaje putanja do konfiguracijske datoteke!");
        let putanja = process.argv[2];
        var podaci = await dsPromise.readFile(putanja, {
            encoding: "utf-8",
        });
        this.pretvoriJSONkonfig(podaci);
        this.provjeriPodatkeKonfiguracije();
    }
    pretvoriJSONkonfig(podaci) {
        let konf = {};
        var nizPodataka = podaci.split("\n");
        for (let podatak of nizPodataka) {
            var podatakNiz = podatak.split("$");
            var naziv = podatakNiz[0]?.trim();
            if (!naziv)
                continue;
            var vrijednost = podatakNiz[1]?.trim() ?? "";
            if (vrijednost.includes("$")) {
                throw new Error(`Greška: Vrijednost za '${naziv}' ne smije sadržavati znak '$'.`);
            }
            konf[naziv] = vrijednost;
        }
        this.konf = konf;
    }
    provjeriPodatkeKonfiguracije() {
        const konf = this.konf;
        const kljuc = konf.tajniKljucSesija;
        const kljucRegex = /^[a-z0-9!%]+$/i;
        if (!kljuc || kljuc.trim() === "") {
            throw new Error("Fali obavezni konfiguracijski podatak 'tajniKljucSesija'.");
        }
        if (kljuc.length < 100 || kljuc.length > 200) {
            throw new Error("Konfiguracijski podatak 'tajniKljucSesija' mora biti duljine 100-200 znakova.");
        }
        if (!kljucRegex.test(kljuc)) {
            throw new Error("Konfiguracijski podatak 'tajniKljucSesija' smije sadržavati samo mala/velika slova, brojke i specijalne znakove !%.");
        }
        const limit = konf.stranicaLimit;
        const limitBroj = parseInt(limit);
        if (!limit || limit.trim() === "") {
            throw new Error("Fali obavezni konfiguracijski podatak 'stranicaLimit'.");
        }
        if (isNaN(limitBroj)) {
            throw new Error("Konfiguracijski podatak 'stranicaLimit' mora biti broj.");
        }
        if (limitBroj < 10 || limitBroj > 50) {
            throw new Error("Konfiguracijski podatak 'stranicaLimit' mora biti broj između 10 i 50.");
        }
        if (konf.tmdbApiKeyV3 == undefined || konf.tmdbApiKeyV3.trim() == "") {
            throw new Error("Fali obavezni TMDB API ključ u tmdbApiKeyV3.");
        }
        if (konf.tmdbApiKeyV4 == undefined || konf.tmdbApiKeyV4.trim() == "") {
            throw new Error("Fali obavezni TMDB API ključ u tmdbApiKeyV4.");
        }
        if (konf.jwtValjanost == undefined || konf.jwtValjanost.trim() == "") {
            throw new Error("Fali JWT valjanost");
        }
        if (konf.jwtTajniKljuc == undefined || konf.jwtTajniKljuc.trim() == "") {
            throw new Error("Fali JWT tajni kljuc");
        }
    }
}
//# sourceMappingURL=konfiguracija.js.map