import dsPromise from "fs/promises";

type tipKonf = {
	jwtValjanost: string;
	jwtTajniKljuc: string;
	tajniKljucSesija: string;
	tmdbApiKeyV3: string;
	tmdbApiKeyV4: string;
	stranicaLimit: string;
};

export class Konfiguracija {
	private konf: tipKonf;

	constructor() {
		this.konf = this.initKonf();
	}

	private initKonf() {
		return {
			jwtTajniKljuc: "",
			jwtValjanost: "",
			tajniKljucSesija: "",
			tmdbApiKeyV3: "",
			tmdbApiKeyV4: "",
			stranicaLimit: "",
		};
	}

	public dajKonf() {
		return this.konf;
	}

	public async ucitajKonfiguraciju() {
		if (process.argv[2] == undefined)
			throw new Error("Nedostaje putanja do konfiguracijske datoteke!");
		let putanja: string = process.argv[2];

		var podaci: string = await dsPromise.readFile(putanja, {
			encoding: "utf-8",
		});
		this.pretvoriJSONkonfig(podaci);
		this.provjeriPodatkeKonfiguracije();
	}

	private pretvoriJSONkonfig(podaci: string) {
		let konf: { [kljuc: string]: string } = {};
		var nizPodataka = podaci.split("\n");
		for (let podatak of nizPodataka) {
			var podatakNiz = podatak.split("$");
			var naziv = podatakNiz[0]?.trim();

			if (!naziv) continue;

			var vrijednost: string = podatakNiz[1]?.trim() ?? "";

			if (vrijednost.includes("$")) {
				throw new Error(
					`Greška: Vrijednost za '${naziv}' ne smije sadržavati znak '$'.`
				);
			}

			konf[naziv] = vrijednost;
		}

		this.konf = konf as tipKonf;
	}
	private provjeriPodatkeKonfiguracije() {
		const konf = this.konf;

		const kljuc = konf.tajniKljucSesija;
		const kljucRegex = /^[a-z0-9!%]+$/i;

		if (!kljuc || kljuc.trim() === "") {
			throw new Error(
				"Fali obavezni konfiguracijski podatak 'tajniKljucSesija'."
			);
		}
		if (kljuc.length < 100 || kljuc.length > 200) {
			throw new Error(
				"Konfiguracijski podatak 'tajniKljucSesija' mora biti duljine 100-200 znakova."
			);
		}
		if (!kljucRegex.test(kljuc)) {
			throw new Error(
				"Konfiguracijski podatak 'tajniKljucSesija' smije sadržavati samo mala/velika slova, brojke i specijalne znakove !%."
			);
		}

		const limit = konf.stranicaLimit;
		const limitBroj = parseInt(limit);

		if (!limit || limit.trim() === "") {
			throw new Error("Fali obavezni konfiguracijski podatak 'stranicaLimit'.");
		}
		if (isNaN(limitBroj)) {
			throw new Error(
				"Konfiguracijski podatak 'stranicaLimit' mora biti broj."
			);
		}
		if (limitBroj < 10 || limitBroj > 50) {
			throw new Error(
				"Konfiguracijski podatak 'stranicaLimit' mora biti broj između 10 i 50."
			);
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
