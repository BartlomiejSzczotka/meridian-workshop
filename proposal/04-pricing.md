# Wycena

**RFP:** MC-2026-0417  
**Sekcja:** §4.5 — Pricing

---

## Model rozliczenia

Fixed-fee zgodnie z preferencją Meridian. Cena całkowita nie przekroczy kwoty podanej poniżej niezależnie od nakładu pracy po stronie vendora.

---

## Wycena — zakres podstawowy (R1–R4)

| # | Zakres | Cena (USD) |
|---|---|---|
| R1 | Audyt i naprawa modułu Raporty | $8 000 |
| R2 | Widok rekomendacji uzupełniania zapasów | $12 000 |
| R3 | Automatyczne testy E2E (cały dashboard) | $6 000 |
| R4 | Dokumentacja architektury | $2 500 |
| | **Razem — zakres podstawowy** | **$28 500** |

---

## Opcje dodatkowe (D1–D3)

Poniższe pozycje wycenione osobno — mogą zostać dodane do zakresu przed lub w trakcie zaangażowania.

| # | Zakres | Cena (USD) |
|---|---|---|
| D2 | Rozszerzenie i18n (Tokyo — język japoński) | $4 500 |
| D3 | Tryb ciemny (operator-selectable) | $3 000 |
| D1 | Odświeżenie UI (spójność, nie redesign) | $2 500 |

---

## Warunki

- **Płatności:** 40% przy podpisaniu umowy, 30% po odbiorze Fazy 1, 30% przy odbiorze końcowym.
- **Zakres zmian:** zmiany w zakresie wymagają pisemnego potwierdzenia i odrębnej wyceny. Nie blokują prac nad zakresem podstawowym.
- **Gwarancja:** 30 dni po odbiorze końcowym — błędy w dostarczonym zakresie naprawiamy bezpłatnie.
- **Własność kodu:** po pełnej płatności całość kodu przechodzi na własność Meridian Components.

---

## Założenia wyceny

- Środowisko uruchomieniowe dostępne od dnia startu zaangażowania.
- Meridian zapewnia punkt kontaktowy (Tanaka lub delegat) do weryfikacji wymagań R2.
- Wycena nie obejmuje migracji infrastruktury, zmiany bazy danych ani integracji z systemami zewnętrznymi.
