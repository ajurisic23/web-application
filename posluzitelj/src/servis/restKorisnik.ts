import { KorisnikDAO } from "./korisnikDAO.js";
import { Request, Response } from "express";
import { KorisnikI, RWASession } from "../servisI/korisniciI.js";
import * as kodovi from "../zajednicko/kodovi.js";
import { posaljiMail } from "../zajednicko/mail.js";

export class RestKorisnik {
	private kdao;

	constructor() {
		this.kdao = new KorisnikDAO();
	}

	odjava(zahtjev: Request, odgovor: Response) {
		zahtjev.session.destroy((err) => {
			if (err) {
				return odgovor.status(500).send({ greska: "Greška pri odjavi" });
			}
			odgovor.clearCookie("RWA_sesija");
			return odgovor.status(200).send({ status: "uspjeh" });
		});
	}
	async getKorisnici(zahtjev: Request, odgovor: Response) {
		odgovor.type("application/json");
		const sesija = zahtjev.session as RWASession;

		if (!sesija.korime || sesija.tip_korisnika_id !== 3) {
			return odgovor.status(403).send({ greska: "zabranjen pristup" });
		}

		try {
			const korisnici = await this.kdao.dajSve();

			return odgovor.status(200).send(korisnici);
		} catch (err) {
			return odgovor
				.status(500)
				.send({ greska: "Greška pri dohvaćanju korisnika." });
		}
	}

	async postKorisnici(zahtjev: Request, odgovor: Response) {
		odgovor.type("application/json");
		const podaci = zahtjev.body;
		if (!podaci.korime || podaci.korime.trim() === "") {
			return odgovor.status(400).send({ greska: "Nevaljano korisničko ime" });
		}

		const postojećiKorisnik = await this.kdao.daj(podaci.korime);
		if (postojećiKorisnik) {
			return odgovor.status(400).send({ greska: "Korisničko ime zauzeto!" });
		}

		if (!podaci.email || podaci.email.trim() === "") {
			return odgovor.status(400).send({ greska: "Nevaljana email adresa" });
		}
		const postojećiKorisnikEmail = await this.kdao.dajPoEmailu(podaci.email);
		if (postojećiKorisnikEmail) {
			return odgovor.status(400).send({ greska: "Email adresa je zauzeta!" });
		}

		const sol = kodovi.generirajSol();
		const hash = kodovi.kreirajSHA256(podaci.lozinka, sol);
		const aktivacijskiKod =
			Math.floor(Math.random() * (99999 - 10000 + 1)) + 10000;

		const noviKorisnik: KorisnikI = {
			ime: podaci.ime ?? null,
			prezime: podaci.prezime ?? null,
			adresa: podaci.adresa ?? null,
			telefon: podaci.telefon ?? null,
			dob: podaci.dob ?? null,
			korime: podaci.korime,
			lozinka: hash,
			sol: sol,
			email: podaci.email,
			tip_korisnika_id: 1,
			broj_pokusaja: 0,
			blokiran: 0,
			verificiran: 0,
			aktivacijskiKod: aktivacijskiKod,
		};

		this.kdao.dodaj(noviKorisnik);
		this.obradiSlanjeMaila(noviKorisnik, aktivacijskiKod);
		return odgovor.status(201).send({ status: "uspjeh" });
	}

	private async obradiSlanjeMaila(korisnik: KorisnikI, kod: number) {
		try {
			let aktivacijskiLink = `http://localhost:12222/api/aktivacijaRacuna?korime=${korisnik.korime}&kod=${kod}`;
			let tekstPoruke = `Poštovani, nakon registracije prilikom prve prijave morate unijeti aktivacijski kod./nVaš aktivacijski kod je: ${kod}.`;

			console.log("------------------------------------------");
			console.log(`AKTIVACIJA ZA: ${korisnik.korime}`);
			console.log("LINK:", aktivacijskiLink);
			console.log("------------------------------------------");

			await posaljiMail(
				"ajurisic23@student.foi.hr",
				korisnik.email,
				"Aktivacija korisničkog računa",
				tekstPoruke
			);
		} catch (greška) {
			console.log("Greška kod slanja maila: ", greška);
		}
	}

	deleteKorisnici(zahtjev: Request, odgovor: Response) {
		odgovor.type("application/json");
		odgovor.status(501);
		let poruka = { greska: "metoda nije implementirana" };
		odgovor.send(poruka);
	}

	putKorisnici(zahtjev: Request, odgovor: Response) {
		odgovor.type("application/json");
		odgovor.status(501);
		let poruka = { greska: "metoda nije implementirana" };
		odgovor.send(poruka);
	}

	async getKorisnik(zahtjev: Request, odgovor: Response) {
		odgovor.type("application/json");
		let korime = zahtjev.params["korime"];
		if (korime == undefined) {
			odgovor.status(400).send({ greska: "Nedostaje korisničko ime" });
			return;
		}

		let korisnik = await this.kdao.daj(korime);

		if (korisnik === null || korisnik === undefined) {
			odgovor.status(404).send({ greska: `nepostojeći resurs` });

			return;
		}

		odgovor.status(200).send(korisnik);
	}

	getKorisnikPrijava(zahtjev: Request, odgovor: Response) {
		odgovor.type("application/json");
		let korime = zahtjev.params["korime"];

		if (!korime) return this.posaljiGresku(odgovor);

		this.kdao.daj(korime).then((korisnik) => {
			if (!this.validirajKorisnika(korisnik, odgovor)) return;

			const lozinka = kodovi.kreirajSHA256(zahtjev.body.lozinka, korisnik!.sol);

			if (korisnik!.lozinka === lozinka) {
				this.prijaviUspjesno(korisnik!, zahtjev, odgovor);
			} else {
				this.obradiNeuspjesnuPrijavu(korisnik!, odgovor);
			}
		});
	}
	validirajKorisnika(korisnik: KorisnikI | null, odgovor: Response): boolean {
		if (!korisnik) {
			odgovor.status(404).send({ greska: "nepostojeći resurs" });
			return false;
		}
		if (korisnik.verificiran === 0) {
			odgovor
				.status(401)
				.send({ greska: "Račun nije aktiviran. Provjerite e-mail!" });
			return false;
		}

		if (korisnik.blokiran === 1) {
			odgovor.status(403).send({ greska: "zabranjen pristup" });
			return false;
		}

		return true;
	}
	prijaviUspjesno(korisnik: KorisnikI, zahtjev: Request, odgovor: Response) {
		let sesija = zahtjev.session as RWASession;
		sesija.korisnik = korisnik.ime + " " + korisnik.prezime;
		sesija.korime = korisnik.korime;
		sesija.tip_korisnika_id = korisnik.tip_korisnika_id;
		sesija.korisnik_id = korisnik.id!;
		korisnik.broj_pokusaja = 0;
		this.kdao.azuriraj(korisnik.korime, korisnik);

		odgovor
			.status(201)
			.send({
				status: "uspjeh",
				tip_korisnika_id: korisnik.tip_korisnika_id,
				id: korisnik.id,
			});
	}
	obradiNeuspjesnuPrijavu(korisnik: KorisnikI, odgovor: Response) {
		korisnik.broj_pokusaja++;

		if (korisnik.broj_pokusaja >= 3) {
			korisnik.blokiran = 1;
			this.kdao.azuriraj(korisnik.korime, korisnik);

			odgovor.status(403).send({
				greska: "zabranjen pristup",
			});
			return;
		}

		this.kdao.azuriraj(korisnik.korime, korisnik);
		this.posaljiGresku(odgovor);
	}
	posaljiGresku(odgovor: Response) {
		odgovor.status(401).send({ greska: "Krivi podaci!" });
	}

	postKorisnik(zahtjev: Request, odgovor: Response) {
		odgovor.type("application/json");
		odgovor.status(405);
		let poruka = { greska: "zabranjena metoda" };
		odgovor.send(poruka);
	}

	deleteKorisnik(zahtjev: Request, odgovor: Response) {
		odgovor.type("application/json");
		if (zahtjev.params["korime"] != undefined) {
			this.kdao.obrisi(zahtjev.params["korime"]);
			let poruka = { ok: "obrisan" };
			odgovor.send(poruka);
			return;
		}

		odgovor.status(407);
		let poruka = { greska: "Nedostaje podatak" };
		odgovor.send(poruka);
	}

	async putKorisnik(zahtjev: Request, odgovor: Response) {
		odgovor.type("application/json");
		const korimeZaPromjenu = zahtjev.params["korime"];
		const sesija = zahtjev.session as RWASession;

		if (!this.provjeriAdmina(sesija, odgovor)) {
			return;
		}

		if (!korimeZaPromjenu) {
			return odgovor
				.status(400)
				.send({ greska: "Nedostaje korisničko ime u putanji." });
		}

		const { blokiran, tip_korisnika_id } = zahtjev.body;

		try {
			if (blokiran !== undefined) {
				await this.obradiBlokiranje(
					korimeZaPromjenu,
					blokiran,
					sesija,
					odgovor
				);
				return;
			}

			if (tip_korisnika_id !== undefined) {
				await this.obradiPromjenuUloge(
					korimeZaPromjenu,
					tip_korisnika_id,
					odgovor
				);
				return;
			}

			return odgovor.status(400).send({
				greska: "Nedostaju podatci!",
			});
		} catch (error) {
			console.error("Greška pri PUT /api/korisnici/:korime:", error);
			return odgovor
				.status(500)
				.send({ greska: "Greška poslužitelja pri ažuriranju." });
		}
	}

	private provjeriAdmina(sesija: RWASession, odgovor: Response): boolean {
		if (!sesija.korime || sesija.tip_korisnika_id !== 3) {
			odgovor.status(403).send({
				greska: "zabranjen pristup",
			});
			return false;
		}
		return true;
	}

	private async obradiBlokiranje(
		korime: string,
		blokiran: number,
		sesija: RWASession,
		odgovor: Response
	): Promise<void> {
		if (korime === sesija.korime) {
			odgovor.status(403).send({ greska: "zabranjen pristup" });
			return;
		}

		const korisnik = await this.kdao.daj(korime);
		if (!korisnik) {
			odgovor.status(404).send({ greska: "nepostojeći resurs" });
			return;
		}

		await this.kdao.promijeniStanjeKor(korime, blokiran);

		odgovor.status(201).send({ status: "uspjeh" });
	}

	private async obradiPromjenuUloge(
		korime: string,
		tipId: number,
		odgovor: Response
	): Promise<void> {
		if (tipId !== 1 && tipId !== 2) {
			odgovor.status(400).send({
				greska:
					"Mijenjanje uloge može se izvršiti samo na obicnom korisniku ili moderatoru!",
			});
			return;
		}

		const korisnik = await this.kdao.daj(korime);
		if (!korisnik) {
			odgovor.status(404).send({ greska: `nepostojeći resurs` });
			return;
		}

		await this.kdao.promijeniUlogu(korime, tipId);

		odgovor.status(201).send({ status: "uspjeh" });
	}

	async getAktivacija(zahtjev: Request, odgovor: Response) {
		odgovor.type("application/json");
		let korime = zahtjev.query["korime"] as string;
		let kod = parseInt(zahtjev.query["kod"] as string);

		if (!korime || !kod) {
			return odgovor
				.status(400)
				.send({ greska: "Nedostaju podaci za aktivaciju." });
		}

		let korisnik = await this.kdao.daj(korime);

		if (korisnik && korisnik.aktivacijskiKod === kod) {
			await this.kdao.aktivirajKorisnika(korime);
			return odgovor
				.status(200)
				.send({ status: "uspjeh", poruka: "Račun uspješno aktiviran!" });
		} else {
			return odgovor.status(401).send({ greska: "Nevažeći kod!" });
		}
	}

	public getTrenutniKorisnik(zahtjev: Request, odgovor: Response) {
		odgovor.type("application/json");
		const sesija = zahtjev.session as RWASession;

		if (sesija && sesija.korime) {
			return odgovor.status(200).send({
				korime: sesija.korime,
				tip_korisnika_id: sesija.tip_korisnika_id,
				id: sesija.korisnik_id,
			});
		} else {
			return odgovor.status(401).send({ greska: "Niste prijavljeni" });
		}
	}
}
