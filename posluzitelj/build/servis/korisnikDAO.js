import Baza from "../zajednicko/sqliteBaza.js";
export class KorisnikDAO {
    baza;
    constructor() {
        this.baza = new Baza("podaci/RWA2025ajurisic23.sqlite");
        this.baza.spoji();
    }
    async dajSve() {
        let sql = "SELECT * FROM korisnik;";
        var podaci = (await this.baza.dajPodatke(sql, []));
        let rezultat = new Array();
        for (let p of podaci) {
            let k = {
                id: p["id"] ?? 0,
                ime: p["ime"] ?? null,
                prezime: p["prezime"] ?? null,
                adresa: p["adresa"] ?? null,
                korime: p["korime"],
                lozinka: p["lozinka"],
                sol: p["sol"],
                email: p["email"],
                tip_korisnika_id: p["tip_korisnika_id"],
                broj_pokusaja: p["broj_pokusaja"],
                blokiran: p["blokiran"],
                telefon: p["telefon"] ?? null,
                dob: p["dob"] ?? null,
                verificiran: p["verificiran"] ?? 0,
                aktivacijskiKod: p["aktivacijskiKod"] ?? 0,
            };
            rezultat.push(k);
        }
        return rezultat;
    }
    async dajPoEmailu(email) {
        let sql = "SELECT * FROM korisnik WHERE email=?;";
        var podaci = (await this.baza.dajPodatke(sql, [email]));
        if (podaci.length == 1 && podaci[0] != undefined) {
            let p = podaci[0];
            let k = {
                id: p["id"] ?? 0,
                ime: p["ime"] ?? null,
                prezime: p["prezime"] ?? null,
                adresa: p["adresa"] ?? null,
                korime: p["korime"],
                lozinka: p["lozinka"],
                sol: p["sol"],
                email: p["email"],
                tip_korisnika_id: p["tip_korisnika_id"],
                broj_pokusaja: p["broj_pokusaja"],
                blokiran: p["blokiran"],
                telefon: p["telefon"] ?? null,
                dob: p["dob"] ?? null,
                verificiran: p["verificiran"] ?? 0,
                aktivacijskiKod: p["aktivacijskiKod"] ?? 0,
            };
            return k;
        }
        return null;
    }
    async daj(korime) {
        let sql = "SELECT * FROM korisnik WHERE korime=?;";
        var podaci = (await this.baza.dajPodatke(sql, [
            korime,
        ]));
        if (podaci.length == 1 && podaci[0] != undefined) {
            let p = podaci[0];
            let k = {
                id: p["id"] ?? 0,
                ime: p["ime"] ?? null,
                prezime: p["prezime"] ?? null,
                adresa: p["adresa"] ?? null,
                korime: p["korime"],
                lozinka: p["lozinka"],
                sol: p["sol"],
                email: p["email"],
                tip_korisnika_id: p["tip_korisnika_id"],
                broj_pokusaja: p["broj_pokusaja"],
                blokiran: p["blokiran"],
                telefon: p["telefon"] ?? null,
                dob: p["dob"] ?? null,
                verificiran: p["verificiran"] ?? 0,
                aktivacijskiKod: p["aktivacijskiKod"] ?? 0,
            };
            return k;
        }
        return null;
    }
    dodaj(korisnik) {
        console.log(korisnik);
        let sql = `INSERT INTO korisnik (ime,prezime,adresa,telefon,dob,korime,lozinka,sol,email,broj_pokusaja,blokiran,tip_korisnika_id,verificiran,aktivacijskiKod) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)`;
        let podaci = [
            korisnik.ime ?? null,
            korisnik.prezime ?? null,
            korisnik.adresa ?? null,
            korisnik.telefon ?? null,
            korisnik.dob ?? null,
            korisnik.korime,
            korisnik.lozinka,
            korisnik.sol,
            korisnik.email,
            korisnik.broj_pokusaja,
            korisnik.blokiran,
            korisnik.tip_korisnika_id,
            korisnik.verificiran ?? 0,
            korisnik.aktivacijskiKod ?? 0,
        ];
        this.baza.ubaciAzurirajPodatke(sql, podaci);
        return true;
    }
    obrisi(korime) {
        let sql = "DELETE FROM korisnik WHERE korime=?";
        this.baza.ubaciAzurirajPodatke(sql, [korime]);
        return true;
    }
    azuriraj(korime, korisnik) {
        let sql = `UPDATE korisnik SET ime = ?, 
                prezime = ?, 
                adresa = ?, 
                korime = ?, 
                lozinka = ?, 
                email = ?, 
                tip_korisnika_id = ?, 
                broj_pokusaja = ?, 
                blokiran = ?, 
                telefon = ?, 
                dob = ?, 
                sol = ?, 
                aktivacijskiKod = ?, 
                verificiran = ?  WHERE korime = ?`;
        let podaci = [
            korisnik.ime ?? null,
            korisnik.prezime ?? null,
            korisnik.adresa ?? null,
            korisnik.korime,
            korisnik.lozinka,
            korisnik.email,
            korisnik.tip_korisnika_id,
            korisnik.broj_pokusaja,
            korisnik.blokiran,
            korisnik.telefon ?? null,
            korisnik.dob ?? null,
            korisnik.sol,
            korisnik.aktivacijskiKod ?? 0,
            korisnik.verificiran ?? 0,
            korime,
        ];
        this.baza.ubaciAzurirajPodatke(sql, podaci);
        return true;
    }
    async promijeniStanjeKor(korime, statusBlokade) {
        let sql = "UPDATE korisnik SET blokiran = ?, broj_pokusaja = 0 WHERE korime = ?";
        await this.baza.ubaciAzurirajPodatke(sql, [statusBlokade, korime]);
        return true;
    }
    async promijeniUlogu(korime, tip_korisnika_id) {
        let sql = "UPDATE korisnik SET tip_korisnika_id = ? WHERE korime = ?";
        await this.baza.ubaciAzurirajPodatke(sql, [tip_korisnika_id, korime]);
        return true;
    }
    async dajKorisnikIdPoKorime(korime) {
        let sql = `SELECT id FROM korisnik WHERE korime = ?;`;
        let podaci = await this.baza.dajPodatke(sql, [korime]);
        return podaci.length > 0 ? podaci[0].id : null;
    }
    async aktivirajKorisnika(korime) {
        let sql = "UPDATE korisnik SET verificiran = 1 WHERE korime = ?";
        await this.baza.ubaciAzurirajPodatke(sql, [korime]);
        return true;
    }
}
//# sourceMappingURL=korisnikDAO.js.map