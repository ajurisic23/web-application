import cors from "cors";
import { __dirname } from "./zajednicko/esmPomocnik.js";
import express, { Application } from "express";
import { dajPort } from "./zajednicko/esmPomocnik.js";
import { Konfiguracija } from "./zajednicko/konfiguracija.js";
import {
	pripremiPutanjeResursTMDB,
	pripremiPutanjeResursKorisnika,
	pripremiPutanjeResursKolekcija,
} from "./servis/servis.js";
import sesija from "express-session";
import kolacici from "cookie-parser";
import fs from "fs";
//import {pripremiPutanjeWebAplikacije,pripremiStaticnePutanje,} from "./aplikacija/aplikacija.js";
main(process.argv);

async function main(argv: Array<string>) {
	if (argv.length < 3 || argv.length > 4) {
		console.error("Greška: Neispravan broj argumenata.");
		console.error(
			"Korištenje: npm run zadaca -- nazivDatotekeKonfiguracije.conf [port]"
		);
		process.exit(1);
	}

	let nazivDatoteke = argv[2] as string;

	if (!fs.existsSync(nazivDatoteke)) {
		if (fs.existsSync("podaci/" + nazivDatoteke)) {
			nazivDatoteke = "podaci/" + nazivDatoteke;
		} else {
			console.error(
				`Greška: Datoteka '${argv[2]}' ne postoji (ni u korijenu ni u mapi 'podaci').`
			);
			process.exit(1);
		}
	}
	process.argv[2] = nazivDatoteke;
	let port: number = dajPort("ajurisic23");
	if (argv[3] != undefined) {
		port = parseInt(argv[3]);
	}

	let konf: Konfiguracija | null = null;
	try {
		konf = await inicjalizirajKonfiguraciju();
	} catch (greska: Error | any) {
		if (process.argv.length == 2)
			console.error("Potrebno je dati naziv datoteke");
		else if (greska.path != undefined)
			console.error("Nije moguće otvoriti datoteku: " + greska.path);
		else console.log(greska.message);
		process.exit();
	}

	const server: Application = express();

	inicjalizirajPostavkeServera(server, konf);

	pripremiPutanjeServera(server, konf, port);
	pokreniServer(server, port);
}

async function inicjalizirajKonfiguraciju(): Promise<Konfiguracija> {
	let konf = new Konfiguracija();
	await konf.ucitajKonfiguraciju();
	return konf;
}

function pripremiPutanjeServera(
	server: Application,
	konf: Konfiguracija,
	port: number
) {
	pripremiPutanjeResursKorisnika(server, konf);
	//pripremiStaticnePutanje(server);
	//pripremiPutanjeWebAplikacije(server, konf, port);
	pripremiPutanjeResursTMDB(server, konf);
	pripremiPutanjeResursKolekcija(server, konf);
	server.use("/api/slike", express.static(__dirname() + "/../podaci/slike"));
	server.use("/", express.static(__dirname() + "/../angular/browser"));

	server.use(
		"/api/dokumentacija",
		express.static(__dirname() + "/../podaci/dokumentacija")
	);
	server.use((zahtjev, odgovor) => {
		odgovor.status(404);
		var poruka = { greska: "nepostojeći resurs" };
		odgovor.send(JSON.stringify(poruka));
	});
}

function inicjalizirajPostavkeServera(
	server: Application,
	konf: Konfiguracija
) {
	server.use(express.json());
	server.use(express.urlencoded({ extended: true }));
	server.use(
		cors({
			origin: (origin, povratniPoziv) => {
				console.log(origin);
				if (
					!origin ||
					origin.startsWith("http://spider.foi.hr:") ||
					origin.startsWith("http://localhost:")
				) {
					povratniPoziv(null, true);
				} else {
					povratniPoziv(new Error("Nije dozvoljeno zbog CORS"));
				}
			},
			credentials: true,
			optionsSuccessStatus: 200,
		})
	);

	server.use(kolacici());
	server.use(
		sesija({
			secret: konf.dajKonf().tajniKljucSesija,
			saveUninitialized: true,
			cookie: { maxAge: 1000 * 60 * 60 * 3 },
			resave: false,
		})
	);
}

function pokreniServer(server: Application, port: number) {
	server.listen(port, () => {
		console.log(`Server pokrenut na portu: ${port}`);
	});
}
