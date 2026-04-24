# Harmonogram

**RFP:** MC-2026-0417  
**Sekcja:** §4.4 — Timeline

---

## Podejście

Harmonogram trójfazowy. Każda faza kończy się działającym oprogramowaniem — nie dokumentem. IT może zatwierdzać zmiany od końca Fazy 1.

Zakładamy start zaangażowania: **19 maja 2026** (po podpisaniu umowy ok. 15 maja).

---

## Faza 1 — Fundament (tygodnie 1–2, 19 maja – 29 maja)

**Cel:** rozpoznanie + testy automatyczne + naprawa Raportów

| Zadanie | Opis |
|---|---|
| Audyt kodu | Przegląd całego repozytorium; dokumentacja stanu aktualnego |
| Dokumentacja architektury (R4) | Diagram + opis przepływu danych — przekazanie do IT |
| Testy E2E — infrastruktura (R3) | Konfiguracja Playwright, pierwsze testy dla istniejących widoków |
| Naprawa Raportów (R1) | Audyt defektów + naprawa + pokrycie testami |

**Punkt kontrolny:** demo naprawionego modułu Raporty z działającymi testami. IT może zweryfikować pokrycie.

---

## Faza 2 — Nowa funkcjonalność (tygodnie 3–4, 1 czerwca – 12 czerwca)

**Cel:** widok Restocking + pełne pokrycie testami

| Zadanie | Opis |
|---|---|
| Endpoint `/api/restock` (R2) | Logika rekomendacji w FastAPI |
| Widok Restocking (R2) | Nowy widok Vue z filtrem magazynu i limitem budżetowym |
| Testy E2E — rozszerzenie (R3) | Pokrycie nowego widoku + uzupełnienie luk w pozostałych |
| D2/D3 opcjonalnie | Internacjonalizacja / tryb ciemny jeśli zakres zostanie potwierdzony |

**Punkt kontrolny:** demo widoku Restocking z Tanaka — weryfikacja logiki rekomendacji.

---

## Faza 3 — Odbiór (tydzień 5, 15 czerwca – 19 czerwca)

**Cel:** stabilizacja, dokumentacja, przekazanie

| Zadanie | Opis |
|---|---|
| Poprawki z feedbacku | Korekty po demo z Fazy 2 |
| Finalna dokumentacja | Architektura, opis testów, instrukcja uruchomienia dla IT |
| Przekazanie | Code review, dostępy, sesja Q&A z IT |

**Odbiór końcowy:** 19 czerwca 2026

---

## Podsumowanie

| Faza | Okres | Kluczowy deliverable |
|---|---|---|
| 1 — Fundament | 19–29 maja | Raporty naprawione, architektura udokumentowana |
| 2 — Funkcjonalność | 1–12 czerwca | Widok Restocking, pełne testy E2E |
| 3 — Odbiór | 15–19 czerwca | Przekazanie, dokumentacja końcowa |

Całkowity czas zaangażowania: **5 tygodni** od daty startu.

---

*Harmonogram zakłada dostęp do środowiska i punkty kontaktowe po stronie Meridian w ciągu 1 dnia roboczego. Opóźnienia po stronie klienta mogą przesunąć daty odbioru.*
