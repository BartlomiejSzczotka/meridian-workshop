# Podejście techniczne

**RFP:** MC-2026-0417  
**Sekcja:** §4.2 — Technical Approach

---

## Założenia

Na podstawie odpowiedzi Meridian na nasze pytania wyjaśniające przyjmujemy następujące założenia:

- Meridian nie posiada wewnętrznej listy błędów R1 — audyt modułu Raporty leży po stronie vendora.
- D1 (modernizacja UI) oznacza spójność z istniejącym systemem kolorów i komponentów, nie pełny redesign.
- R3 (testy automatyczne) obejmuje cały dashboard, nie tylko wybrane widoki.
- Model rozliczenia: fixed-fee zgodnie z preferencją klienta.

---

## R1 — Naprawa modułu Raporty

Podchodzimy do R1 jako do audytu, nie poprawki listy. Nie zakładamy, że znamy pełen zakres defektów — zamiast tego:

1. **Audyt kodu i zachowania** — przejrzymy moduł Raporty pod kątem logiki filtrów, spójności wywołań API, obsługi i18n oraz błędów konsolowych. Udokumentujemy każdy znaleziony problem przed przystąpieniem do naprawy.
2. **Naprawa** — zidentyfikowane defekty naprawiamy w kolejności priorytetu operacyjnego (najpierw te, które wpływają na wyniki widoczne dla użytkownika).
3. **Weryfikacja** — każda naprawa pokryta testem E2E (patrz R3), zanim trafi do środowiska klienta.

Stack: Vue 3 (Composition API), FastAPI — pracujemy w istniejącym stosie, bez migracji frameworka.

---

## R2 — Widok rekomendacji uzupełniania zapasów

Nowy widok Restocking dostępny z głównej nawigacji. Funkcjonalność:

- Operator wybiera magazyn i podaje limit budżetowy.
- System oblicza rekomendacje zamówień na podstawie: aktualnego poziomu zapasów, prognozy popytu i minimalnego progu uzupełnienia.
- Wynik: lista pozycji z rekomendowaną ilością i szacowanym kosztem, suma nie przekraczająca podanego budżetu.
- Możliwość eksportu lub przekazania do procesu zamówień (zakres do uzgodnienia z Tanaka).

Implementacja: nowy endpoint FastAPI (`/api/restock`) + widok Vue. Logika rekomendacji oparta na danych już dostępnych w systemie (zapasy, zamówienia, popyt).

---

## R3 — Automatyczne testy E2E

Testy automatyczne są warunkiem koniecznym — IT nie zatwierdzi żadnych zmian bez pokrycia. Dlatego R3 realizujemy równolegle z R1, nie po nim.

Narzędzie: **Playwright** — standardowe rozwiązanie dla aplikacji Vue, dobrze integruje się z istniejącym środowiskiem (Vite, port 3000).

Zakres pokrycia (cały dashboard):
- Widok Inventory — filtry, wyświetlanie stanów magazynowych
- Widok Orders — filtry statusu, widok szczegółowy
- Widok Reports — wszystkie naprawione filtry i przepływy
- Widok Restocking — nowa funkcjonalność (R2)
- Widok Dashboard/Summary — kluczowe metryki

Testy uruchamiane lokalnie i w CI. Dokumentacja konfiguracji przekazana działowi IT.

---

## R4 — Dokumentacja architektury

Przeprowadzimy własne rozpoznanie kodu — nie opieramy się na notatkach poprzedniego vendora, które są niekompletne. Dostarczymy:

- Diagram architektury (komponent frontend → API → warstwa danych)
- Opis przepływu danych i systemu filtrów
- Mapę widoków i endpointów API
- Znane ograniczenia i rekomendacje dla IT

Format: dokument HTML gotowy do przekazania, bez zależności zewnętrznych.

---

## D1 — Spójność UI (pożądane)

W zakresie prac przy R1 i R2 będziemy dbać o spójność z istniejącym systemem: paleta kolorów (slate/gray), komponenty SVG, układ CSS Grid. Nie proponujemy przepisania warstwy wizualnej — ewentualne odświeżenie stylu to osobny zakres.

## D2 — Internacjonalizacja (pożądane)

Tokio pracuje w angielskim interfejsie. Rozszerzenie i18n na pozostałe moduły jest możliwe w ramach tego samego stosu (Vue i18n). Do wyceny jako opcja dodatkowa.

## D3 — Tryb ciemny (pożądane)

Możliwy do realizacji przez system tokenów CSS bez przepisywania komponentów. Do wyceny jako opcja dodatkowa.
