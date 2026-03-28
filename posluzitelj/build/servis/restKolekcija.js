import { IncomingForm } from "formidable";
import { KolekcijaDAO } from "./kolekcijaDAO.js";
import { KorisnikDAO } from "./korisnikDAO.js";
import * as path from "path";
import { __dirname } from "../zajednicko/esmPomocnik.js";
import * as ds from "fs/promises";
export class RestKolekcija {
    kdao;
    stranicaLimit;
    kordao;
    constructor(konf) {
        this.kdao = new KolekcijaDAO(konf);
        this.stranicaLimit = parseInt(konf.dajKonf().stranicaLimit);
        this.kordao = new KorisnikDAO();
    }
    async getSveMojeKolekcije(zahtjev, odgovor) {
        odgovor.type("application/json");
        const sesija = zahtjev.session;
        if (!sesija.korime) {
            return odgovor
                .status(403)
                .send({ greska: "Zabranjen pristup - niste prijavljeni." });
        }
        try {
            const korisnikId = await this.kordao.dajKorisnikIdPoKorime(sesija.korime);
            if (!korisnikId) {
                return odgovor.status(404).send({ greska: "Korisnik nije pronađen." });
            }
            const kolekcije = await this.kdao.dajSveVlastiteKolekcije(korisnikId);
            return odgovor.status(200).send(kolekcije);
        }
        catch (err) {
            console.error("Greška pri dohvaćanju svih kolekcija:", err);
            return odgovor.status(500).send({ greska: "Greška poslužitelja." });
        }
    }
    async getJavneKolekcije(zahtjev, odgovor) {
        odgovor.type("application/json");
        let stranica = parseInt(zahtjev.query["stranica"]);
        if (isNaN(stranica) || stranica < 1) {
            stranica = 1;
        }
        try {
            const kolekcije = await this.kdao.dajJavne(stranica);
            const ukupnoKolekcija = await this.kdao.dajUkupanBrojJavnih();
            const ukupnoStranica = Math.ceil(ukupnoKolekcija / this.stranicaLimit);
            return odgovor.status(200).send({
                kolekcije: kolekcije,
                ukupno_stranica: ukupnoStranica,
                trenutna_stranica: stranica,
                limit: this.stranicaLimit,
            });
        }
        catch (err) {
            console.error("Greška pri dohvaćanju javnih kolekcija:", err);
            return odgovor.status(500).send({ greska: "Greška poslužitelja." });
        }
    }
    async getMojeKolekcije(zahtjev, odgovor) {
        odgovor.type("application/json");
        let stranica = parseInt(zahtjev.query["stranica"]);
        if (isNaN(stranica) || stranica < 1) {
            stranica = 1;
        }
        const sesija = zahtjev.session;
        if (!sesija.korime) {
            return odgovor.status(403).send({ greska: "zabranjen pristup" });
        }
        const korime = sesija.korime;
        const korisnikId = await this.kordao.dajKorisnikIdPoKorime(korime);
        if (!korisnikId) {
            return odgovor
                .status(500)
                .send({ greska: "Greška u bazi: ID korisnika nije pronađen." });
        }
        try {
            const kolekcije = await this.kdao.dajVlastiteKolekcije(korisnikId, stranica);
            const ukupnoKolekcija = await this.kdao.dajUkupanBrojPrivatnih(korisnikId);
            const ukupnoStranica = Math.ceil(ukupnoKolekcija / this.stranicaLimit);
            return odgovor.status(200).send({
                kolekcije: kolekcije,
                ukupno_stranica: ukupnoStranica,
                trenutna_stranica: stranica,
                limit: this.stranicaLimit,
            });
        }
        catch (err) {
            console.error("Greška pri dohvaćanju vlastitih kolekcija:", err);
            return odgovor
                .status(500)
                .send({ greska: "Greška poslužitelja pri dohvaćanju kolekcija." });
        }
    }
    async postKolekcija(zahtjev, odgovor) {
        odgovor.type("application/json");
        const sesija = zahtjev.session;
        if (!sesija.korime || sesija.tip_korisnika_id < 2) {
            return odgovor.status(403).send({
                greska: "zabranjen pristup",
            });
        }
        const direktorijNaDisku = path.join(__dirname(), "..", "..", "podaci", "slike");
        try {
            await ds.mkdir(direktorijNaDisku, { recursive: true });
        }
        catch (dirErr) {
            console.error(`Greška pri kreiranju direktorija:`, dirErr);
            return odgovor.status(500).send({
                greska: "Greška poslužitelja: Nemoguće kreirati direktorij za slike.",
            });
        }
        const form = new IncomingForm({
            keepExtensions: true,
            maxFileSize: 5 * 1024 * 1024,
        });
        try {
            const { parametri, datoteke } = await new Promise((resolve, reject) => {
                form.parse(zahtjev, (err, fields, files) => {
                    if (err)
                        return reject(err);
                    resolve({ parametri: fields, datoteke: files });
                });
            });
            await this.zavrsiSpremanje(odgovor, sesija, parametri, datoteke, direktorijNaDisku);
        }
        catch (err) {
            console.error("Greška pri obradi zahtjeva:", err);
            return odgovor
                .status(500)
                .send({ greska: "Greška poslužitelja pri spremanju kolekcije." });
        }
        return;
    }
    async zavrsiSpremanje(odgovor, sesija, parametri, datoteke, direktorijNaDisku) {
        const nazivParam = parametri["naziv"];
        const opisParam = parametri["opis"];
        const privatnaParam = parametri["privatna"];
        const podaci = {
            naziv: nazivParam?.[0],
            opis: opisParam?.[0],
            privatna: privatnaParam?.[0],
        };
        const slikaFiles = datoteke["slika_datoteka"];
        const privremenaPutanja = slikaFiles?.[0]?.filepath;
        if (!podaci.naziv || podaci.naziv.trim().length === 0) {
            return odgovor
                .status(400)
                .send({ greska: "Naziv kolekcije je obavezan." });
        }
        const korime = sesija.korime;
        const moderatorId = await this.kordao.dajKorisnikIdPoKorime(korime);
        if (!moderatorId) {
            return odgovor
                .status(400)
                .send({ greska: "ID kreatora nije moguće pronaći u bazi." });
        }
        let putanjaSlikeZaBazu = null;
        if (datoteke && privremenaPutanja && slikaFiles && slikaFiles[0]) {
            const originalFilename = slikaFiles[0].originalFilename || "";
            const ime = podaci.naziv.trim().substring(0, 20);
            const konacnoImeDatoteke = `${ime}_${Date.now()}_${originalFilename}`;
            const odredistePutanja = path.join(direktorijNaDisku, konacnoImeDatoteke);
            try {
                await ds.rename(privremenaPutanja, odredistePutanja);
                putanjaSlikeZaBazu = `/slike/${konacnoImeDatoteke}`;
            }
            catch (moveErr) {
                console.error("Greška pri premještanju datoteke:", moveErr);
            }
        }
        const novaKolekcija = {
            naziv: podaci.naziv.trim(),
            privatna: podaci.privatna === "1" ? 1 : 0,
            putanja_slike: putanjaSlikeZaBazu,
            opis: podaci.opis || null,
            korisnik_id: moderatorId,
        };
        await this.kdao.dodajKolekciju(novaKolekcija);
        return odgovor.status(201).send({ status: "uspjeh" });
    }
    async getSadrzajKolekcije(zahtjev, odgovor) {
        odgovor.type("application/json");
        const idKolekcije = parseInt(zahtjev.params["id"]);
        if (isNaN(idKolekcije)) {
            return odgovor.status(400).send({ greska: "Nevažeći ID kolekcije." });
        }
        const trazi = zahtjev.query["trazi"] || "";
        try {
            const kolekcija = await this.kdao.dajKolekcijuPoId(idKolekcije);
            const filmovi = await this.kdao.dajSadrzajKolekcije(idKolekcije, trazi);
            return odgovor.status(200).send({
                vlasnik_id: kolekcija?.korisnik_id,
                filmovi: filmovi,
                privatna: kolekcija?.privatna,
            });
        }
        catch (err) {
            return odgovor.status(500).send({ greska: "Greška poslužitelja." });
        }
    }
    async postDodajFilm(zahtjev, odgovor) {
        const sesija = zahtjev.session;
        if (!sesija.korime) {
            return odgovor.status(401).send({ greska: "Niste prijavljeni" });
        }
        const idParam = zahtjev.params["id"];
        if (!idParam) {
            return odgovor.status(400).send({ greska: "ID kolekcije nedostaje." });
        }
        const kolekcijaId = parseInt(idParam);
        const film = zahtjev.body;
        const korisnikId = await this.kordao.dajKorisnikIdPoKorime(sesija.korime);
        if (korisnikId === null) {
            return odgovor.status(401).send({ greska: "Korisnik nepoznat." });
        }
        try {
            const uspjeh = await this.kdao.dodajFilmUKolekciju(kolekcijaId, film, korisnikId);
            if (uspjeh) {
                return odgovor.status(201).send({ status: "uspjeh" });
            }
            else {
                return odgovor
                    .status(400)
                    .send({ greska: "Film je već u ovoj kolekciji." });
            }
        }
        catch (err) {
            return odgovor.status(500).send({ greska: "Pogreška na poslužitelju." });
        }
    }
    async deleteFilmIzKolekcije(zahtjev, odgovor) {
        odgovor.type("application/json");
        const sesija = zahtjev.session;
        if (!sesija.korime) {
            return odgovor.status(401).send({ greska: "Niste prijavljeni." });
        }
        const kid = parseInt(zahtjev.params["kid"]);
        const fid = parseInt(zahtjev.params["fid"]);
        if (isNaN(kid) || isNaN(fid)) {
            return odgovor
                .status(400)
                .send({ greska: "Nevažeći parametri zahtjeva." });
        }
        try {
            const uspjeh = await this.kdao.obrisiFilmIzKolekcije(kid, fid);
            if (uspjeh) {
                return odgovor
                    .status(200)
                    .send({ status: "uspjeh", poruka: "Film uklonjen iz kolekcije." });
            }
            else {
                return odgovor
                    .status(400)
                    .send({ greska: "Neuspješno brisanje ili zapis ne postoji." });
            }
        }
        catch (err) {
            console.error("Greška pri brisanju filma:", err);
            return odgovor.status(500).send({ greska: "Greška poslužitelja." });
        }
    }
    async putSlika(zahtjev, odgovor) {
        odgovor.type("application/json");
        const sesija = zahtjev.session;
        const kid = parseInt(zahtjev.params["id"]);
        if (!sesija.korime || isNaN(kid)) {
            return odgovor.status(403).send({ greska: "Zabranjen pristup." });
        }
        const kolekcija = await this.kdao.dajKolekcijuPoId(kid);
        const korisnikId = await this.kordao.dajKorisnikIdPoKorime(sesija.korime);
        if (!kolekcija || kolekcija.korisnik_id !== korisnikId) {
            return odgovor
                .status(403)
                .send({ greska: "Nemate ovlasti za izmjenu ove kolekcije." });
        }
        const direktorijNaDisku = path.join(process.cwd(), "podaci", "slike");
        const form = new IncomingForm({
            keepExtensions: true,
            maxFileSize: 5 * 1024 * 1024,
            uploadDir: direktorijNaDisku,
        });
        try {
            const { datoteke } = await new Promise((resolve, reject) => {
                form.parse(zahtjev, (err, fields, files) => {
                    if (err)
                        return reject(err);
                    resolve({ datoteke: files });
                });
            });
            const slikaFiles = datoteke["slika_datoteka"];
            const privremenaPutanja = slikaFiles?.[0]?.filepath;
            if (slikaFiles && slikaFiles[0] && privremenaPutanja) {
                const originalFilename = slikaFiles[0].originalFilename || "";
                const konacnoImeDatoteke = `upd_${kid}_${Date.now()}_${originalFilename}`;
                const odredistePutanja = path.join(direktorijNaDisku, konacnoImeDatoteke);
                await ds.rename(privremenaPutanja, odredistePutanja);
                const putanjaSlikeZaBazu = `/slike/${konacnoImeDatoteke}`;
                const uspjeh = await this.kdao.azurirajPutanjuSlike(kid, putanjaSlikeZaBazu);
                if (uspjeh) {
                    return odgovor
                        .status(200)
                        .send({ status: "uspjeh", novaPutanja: putanjaSlikeZaBazu });
                }
            }
            return odgovor.status(400).send({ greska: "Slika nije primljena." });
        }
        catch (err) {
            console.error("Greška pri ažuriranju slike:", err);
            return odgovor.status(500).send({ greska: "Greška poslužitelja." });
        }
    }
    async putKolekcijaPrivatnost(zahtjev, odgovor) {
        odgovor.type("application/json");
        const kid = parseInt(zahtjev.params["id"]);
        const noviStatus = zahtjev.body.privatna;
        const sesija = zahtjev.session;
        if (!sesija.korisnik_id) {
            return odgovor.status(401).send({ greska: "Niste prijavljeni" });
        }
        const kolekcija = await this.kdao.dajKolekcijuPoId(kid);
        if (!kolekcija) {
            return odgovor.status(404).send({ greska: "Kolekcija ne postoji" });
        }
        if (kolekcija.korisnik_id !== sesija.korisnik_id) {
            return odgovor
                .status(403)
                .send({ greska: "Možete mijenjati samo svoje kolekcije!" });
        }
        const uspjeh = await this.kdao.azurirajPrivatnost(kid, noviStatus);
        if (uspjeh) {
            return odgovor
                .status(200)
                .send({ status: "uspjeh", privatna: noviStatus });
        }
        else {
            return odgovor.status(500).send({ greska: "Greška na serveru" });
        }
    }
}
//# sourceMappingURL=restKolekcija.js.map