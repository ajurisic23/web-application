export interface KorisnikI {
	id?: number;
	ime?: string | null;
	prezime?: string | null;
	adresa?: string | null;
	korime: string;
	lozinka: string;
	sol: string;
	email: string;
	tip_korisnika_id: number;
	broj_pokusaja: number;
	blokiran: number;
	telefon?: string | null;
	dob?: string | null;
	verificiran?: number | undefined;
	aktivacijskiKod?: number | undefined;
}
import { Session } from "express-session";
export interface RWASession extends Session {
	korisnik_id: number;
	korisnik: string | null;
	korime: string;
	tip_korisnika_id: number;
	verificiran?: number;
}
