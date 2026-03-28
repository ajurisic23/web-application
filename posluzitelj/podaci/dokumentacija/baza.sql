-- Creator:       MySQL Workbench 8.0.41/ExportSQLite Plugin 0.1.0
-- Author:        Unknown
-- Caption:       New Model
-- Project:       Name of the project
-- Changed:       2025-11-21 22:25
-- Created:       2025-11-02 22:32

BEGIN;
CREATE TABLE "tip_korisnika"(
  "id" INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
  "naziv" VARCHAR(45) NOT NULL,
  "opis" TEXT,
  CONSTRAINT "id_UNIQUE"
    UNIQUE("id")
);
CREATE TABLE "korisnik"(
  "id" INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
  "ime" VARCHAR(50),
  "prezime" VARCHAR(100),
  "adresa" TEXT,
  "korime" VARCHAR(50) NOT NULL,
  "lozinka" VARCHAR(1000) NOT NULL,
  "email" VARCHAR(100) NOT NULL,
  "tip_korisnika_id" INTEGER NOT NULL,
  "broj_pokusaja" INTEGER NOT NULL,
  "blokiran" INTEGER NOT NULL,
  "Telefon" VARCHAR(45),
  "Dob" VARCHAR(45),
  "sol" VARCHAR(1000) NOT NULL,
  CONSTRAINT "id_UNIQUE"
    UNIQUE("id"),
  CONSTRAINT "korime_UNIQUE"
    UNIQUE("korime"),
  CONSTRAINT "email_UNIQUE"
    UNIQUE("email"),
  CONSTRAINT "fk_korisnik_tip_korisnika"
    FOREIGN KEY("tip_korisnika_id")
    REFERENCES "tip_korisnika"("id")
);
CREATE INDEX "korisnik.fk_korisnik_tip_korisnika_idx" ON "korisnik" ("tip_korisnika_id");
CREATE TABLE "kolekcija"(
  "id" INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
  "naziv" VARCHAR(100) NOT NULL,
  "privatna" INTEGER NOT NULL,
  "putanja_slike" TEXT,
  "opis" VARCHAR(1000),
  "korisnik_id" INTEGER NOT NULL,
  CONSTRAINT "id_UNIQUE"
    UNIQUE("id"),
  CONSTRAINT "fk_kolekcija_korisnik1"
    FOREIGN KEY("korisnik_id")
    REFERENCES "korisnik"("id")
);
CREATE INDEX "kolekcija.fk_kolekcija_korisnik1_idx" ON "kolekcija" ("korisnik_id");
CREATE TABLE "korisnik_has_kolekcija"(
  "korisnik_id" INTEGER NOT NULL,
  "kolekcija_id" INTEGER NOT NULL,
  PRIMARY KEY("korisnik_id","kolekcija_id"),
  CONSTRAINT "fk_korisnik_has_kolekcija_korisnik1"
    FOREIGN KEY("korisnik_id")
    REFERENCES "korisnik"("id"),
  CONSTRAINT "fk_korisnik_has_kolekcija_kolekcija1"
    FOREIGN KEY("kolekcija_id")
    REFERENCES "kolekcija"("id")
);
CREATE INDEX "korisnik_has_kolekcija.fk_korisnik_has_kolekcija_kolekcija1_idx" ON "korisnik_has_kolekcija" ("kolekcija_id");
CREATE INDEX "korisnik_has_kolekcija.fk_korisnik_has_kolekcija_korisnik1_idx" ON "korisnik_has_kolekcija" ("korisnik_id");
CREATE TABLE "sadrzaj"(
  "id" INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
  "naziv" VARCHAR(100) NOT NULL,
  "autor" VARCHAR(100),
  "datum" DATE,
  "velicina" INTEGER,
  "tip" VARCHAR(1000) NOT NULL,
  "putanja_datoteke" TEXT,
  "privatan" INTEGER NOT NULL,
  "korisnik_id" INTEGER,
  "izvor" VARCHAR(100) NOT NULL,
  "opis" TEXT,
  "vanjska_putanja" TEXT,
  CONSTRAINT "id_UNIQUE"
    UNIQUE("id"),
  CONSTRAINT "fk_sadrzaj_korisnik1"
    FOREIGN KEY("korisnik_id")
    REFERENCES "korisnik"("id")
);
CREATE INDEX "sadrzaj.fk_sadrzaj_korisnik1_idx" ON "sadrzaj" ("korisnik_id");
CREATE TABLE "sadrzaj_has_kolekcija"(
  "sadrzaj_id" INTEGER NOT NULL,
  "kolekcija_id" INTEGER NOT NULL,
  PRIMARY KEY("sadrzaj_id","kolekcija_id"),
  CONSTRAINT "fk_sadrzaj_has_kolekcija_sadrzaj1"
    FOREIGN KEY("sadrzaj_id")
    REFERENCES "sadrzaj"("id"),
  CONSTRAINT "fk_sadrzaj_has_kolekcija_kolekcija1"
    FOREIGN KEY("kolekcija_id")
    REFERENCES "kolekcija"("id")
);
CREATE INDEX "sadrzaj_has_kolekcija.fk_sadrzaj_has_kolekcija_kolekcija1_idx" ON "sadrzaj_has_kolekcija" ("kolekcija_id");
CREATE INDEX "sadrzaj_has_kolekcija.fk_sadrzaj_has_kolekcija_sadrzaj1_idx" ON "sadrzaj_has_kolekcija" ("sadrzaj_id");
COMMIT;
INSERT INTO tip_korisnika (naziv, opis) VALUES
('registrirani_korisnik', 'Obicni registrirani korisnik'),
('moderator', 'Može kreirati kolekcije i dodjeljivati korisnike'),
('administrator', 'Ima puni pristup, može mijenjati uloge i blokirati korisnike');
DELETE FROM korisnik
WHERE korime IN ('ajurisi23','noviKorisnik');
DELETE FROM kolekcija
DELETE FROM kolekcija
WHERE naziv = 'MockingBird';
ALTER TABLE korisnik ADD COLUMN aktivacijskiKod INTEGER;
ALTER TABLE korisnik ADD COLUMN aktivan INTEGER DEFAULT 0;
ALTER TABLE korisnik RENAME COLUMN aktivan TO verificiran;
UPDATE korisnik SET verificiran = 1;