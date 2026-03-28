import Baza from "../zajednicko/sqliteBaza.js";
export class KolekcijaDAO {
    baza;
    stranicaLimit;
    nazivBaze = "podaci/RWA2025ajurisic23.sqlite";
    constructor(konf) {
        this.baza = new Baza(this.nazivBaze);
        this.baza.spoji();
        this.stranicaLimit = parseInt(konf.dajKonf().stranicaLimit);
    }
    async dajJavne(stranica) {
        const offset = (stranica - 1) * this.stranicaLimit;
        let sql = `
            SELECT id, naziv, privatna, putanja_slike, opis, korisnik_id 
            FROM kolekcija 
            WHERE privatna = 0 
            ORDER BY id DESC 
            LIMIT ? OFFSET ?;
        `;
        var podaci = await this.baza.dajPodatke(sql, [this.stranicaLimit, offset]);
        return podaci;
    }
    async dajUkupanBrojJavnih() {
        let sql = "SELECT COUNT(id) as ukupno FROM kolekcija WHERE privatna = 0;";
        const rezultat = await this.baza.dajPodatke(sql, []);
        return rezultat.length > 0 ? rezultat[0].ukupno : 0;
    }
    async dajUkupanBrojPrivatnih(korisnikId) {
        let sql = "SELECT COUNT(k.id) as ukupno FROM kolekcija k JOIN korisnik_has_kolekcija uhk ON k.id = uhk.kolekcija_id WHERE uhk.korisnik_id = ?;";
        const rezultat = await this.baza.dajPodatke(sql, [korisnikId]);
        return rezultat.length > 0 ? rezultat[0].ukupno : 0;
    }
    async dajVlastiteKolekcije(korisnikId, stranica) {
        const offset = (stranica - 1) * this.stranicaLimit;
        let sql = `
            SELECT k.* FROM kolekcija k
            JOIN korisnik_has_kolekcija uhk ON k.id = uhk.kolekcija_id
            WHERE uhk.korisnik_id = ?
            ORDER BY k.id DESC
            LIMIT ? OFFSET ?;
        `;
        let podaci = await this.baza.dajPodatke(sql, [
            korisnikId,
            this.stranicaLimit,
            offset,
        ]);
        return podaci;
    }
    async dajSveVlastiteKolekcije(korisnikId) {
        let sql = `
        SELECT k.* FROM kolekcija k
        JOIN korisnik_has_kolekcija khk ON k.id = khk.kolekcija_id
        WHERE khk.korisnik_id = ?
        ORDER BY k.naziv ASC;
    `;
        return await this.baza.dajPodatke(sql, [korisnikId]);
    }
    async dodajKolekciju(kolekcija) {
        let sql = `
            INSERT INTO kolekcija (naziv, privatna, putanja_slike, opis, korisnik_id)
            VALUES (?, ?, ?, ?, ?);
        `;
        let podaci = [
            kolekcija.naziv,
            kolekcija.privatna,
            kolekcija.putanja_slike ?? null,
            kolekcija.opis ?? null,
            kolekcija.korisnik_id,
        ];
        const rezultat = await this.baza.ubaciAzurirajPodatke(sql, podaci);
        const kolekcijaId = rezultat.lastID;
        if (kolekcijaId) {
            let sqlUpravitelj = `
                INSERT INTO korisnik_has_kolekcija (korisnik_id, kolekcija_id)
                VALUES (?, ?);
            `;
            await this.baza.ubaciAzurirajPodatke(sqlUpravitelj, [
                kolekcija.korisnik_id,
                kolekcijaId,
            ]);
            return true;
        }
        return false;
    }
    async dajSadrzajKolekcije(kolekcijaId, filter = "") {
        let sql = `
        SELECT s.* FROM sadrzaj s
        JOIN sadrzaj_has_kolekcija shk ON s.id = shk.sadrzaj_id
        WHERE shk.kolekcija_id = ?
    `;
        let parametri = [kolekcijaId];
        if (filter && filter.trim().length >= 3) {
            sql += ` AND s.naziv LIKE ?`;
            parametri.push(`%${filter}%`);
        }
        var podaci = await this.baza.dajPodatke(sql, parametri);
        return podaci;
    }
    async dodajFilmUKolekciju(kolekcijaId, film, korisnikId) {
        let sqlProvjera = `SELECT id FROM sadrzaj WHERE id = ?`;
        let postoji = await this.baza.dajPodatke(sqlProvjera, [film.id]);
        if (postoji.length === 0) {
            let sqlFilm = `INSERT INTO sadrzaj (id, naziv, opis, datum, vanjska_putanja, tip, izvor, privatan, korisnik_id) 
                       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`;
            await this.baza.ubaciAzurirajPodatke(sqlFilm, [
                film.id,
                film.title || film.name,
                film.overview,
                film.release_date || null,
                film.poster_path,
                "film",
                "tmdb",
                0,
                korisnikId,
            ]);
        }
        try {
            let sqlVeza = `INSERT INTO sadrzaj_has_kolekcija (sadrzaj_id, kolekcija_id) VALUES (?, ?)`;
            await this.baza.ubaciAzurirajPodatke(sqlVeza, [film.id, kolekcijaId]);
            return true;
        }
        catch (e) {
            return false;
        }
    }
    async obrisiFilmIzKolekcije(kolekcijaId, filmId) {
        let sql = `DELETE FROM sadrzaj_has_kolekcija WHERE kolekcija_id = ? AND sadrzaj_id = ?`;
        try {
            await this.baza.ubaciAzurirajPodatke(sql, [kolekcijaId, filmId]);
            return true;
        }
        catch (e) {
            console.error("Greška pri brisanju filma iz kolekcije:", e);
            return false;
        }
    }
    async dajKolekcijuPoId(kolekcijaId) {
        let sql = `SELECT * FROM kolekcija WHERE id = ?`;
        const podaci = await this.baza.dajPodatke(sql, [kolekcijaId]);
        return podaci.length > 0 ? podaci[0] : null;
    }
    async azurirajPrivatnost(kolekcijaId, status) {
        let sql = `UPDATE kolekcija SET privatna = ? WHERE id = ?;`;
        try {
            await this.baza.ubaciAzurirajPodatke(sql, [status, kolekcijaId]);
            return true;
        }
        catch (e) {
            console.error("Greška pri ažuriranju privatnosti:", e);
            return false;
        }
    }
    async azurirajPutanjuSlike(id, putanja) {
        let sql = `UPDATE kolekcija SET putanja_slike = ? WHERE id = ?;`;
        try {
            await this.baza.ubaciAzurirajPodatke(sql, [putanja, id]);
            return true;
        }
        catch (e) {
            return false;
        }
    }
}
//# sourceMappingURL=kolekcijaDAO.js.map