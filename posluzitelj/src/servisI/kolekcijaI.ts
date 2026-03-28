export interface KolekcijaI {
	id?: number;
	naziv: string;
	privatna: number;
	putanja_slike: string | null;
	opis: string | null;
	korisnik_id: number;
}

export interface SadrzajI {
	id: number;
	naziv: string;
	autor: string | null;
	datum: string | null;
	velicina: number | null;
	tip: string;
	putanja_datoteke: string | null;
	privatan: number;
	korisnik_id: number | null;
	izvor: string;
	opis: string | null;
	vanjska_putanja: string | null;
}
