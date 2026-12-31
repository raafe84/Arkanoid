# Arkanoid — 0.1.0-test

Oryginalna gra z gatunku brick-breaker z własnymi poziomami i grafiką.
Niezależny projekt dla Volvo Sensus IHU 3.2, Qt Quick 2.0 / Windows CE 7 ARM.
Nie zawiera elementów graficznych ani poziomów zaczerpniętych z istniejących gier.

## Funkcje

- 20 odmiennych układów; rośnie prędkość piłki, zmniejsza się paletka, pojawiają się wielotrafieniowe i stalowe klocki.
- Bonusy: większa paletka (12 sekund), spowolnienie, dodatkowa piłka (maks. 3), życie i punkty.
- Trzy życia na początek; po przejściu poziomu odblokowuje się następny. Rekord i postęp są zapisywane, jeśli dostępny jest moduł QtQuick.LocalStorage; w przeciwnym razie pozostają w pamięci sesji.
- Sterowanie przeciąganiem palcem, przyciskami (także przytrzymanie) lub strzałkami na komputerze; spacja uruchamia piłkę, P pauzuje.
- Duża plansza 716 × 680 w układzie 748 × 840, skalowana do obszaru przydzielonego przez HMI.
- Systemowa maksymalizacja kafelka przez opcjonalne API IVIExtension, bez niezależnego okna pełnoekranowego.

## Uruchomienie na komputerze (Windows PowerShell)

Z katalogu projektu:

```powershell
cd development
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install PySide6-Essentials
.\.venv\Scripts\python.exe tools/build.py
.\.venv\Scripts\python.exe tools/preview.py
```

Podgląd PC jest niezależny od pojazdu. Pliku Desktop.qml nie ma w paczce IHU.

## Budowanie lokalne

Wymagane: Python 3.9+, Node.js, OpenIHU SDK (tak jak w Klockach) i Zig 0.15.2.
SDK nie jest kopiowany do projektu. Build sprawdzono na SDK commit 26c9a58.

```powershell
cd development
.\.venv\Scripts\python.exe -m pip install ziglang==0.15.2
node --test tests/engine.test.js
.\.venv\Scripts\python.exe tools/build_native.py --sdk C:/Users/PC/OpenIHU/sdk
```

Identyfikatory projektu (kandydaci do prób statycznych/stanowiskowych):

- `PackageID = 0x000000F5`
- `PartNumber = 49008401AA`

Nie wykryto kolizji w sprawdzonych publicznych katalogach; nie jest to formalna
rezerwacja ani potwierdzenie na pojeździe. Patrz [weryfikacja identyfikatorów](development/docs/ID_CHECK.md).
Skrypt odczytuje identyfikatory z `development/app.conf`; nie trzeba podawać ich za każdym razem.
Klocki (`0x000000F4`, `99780432AA`) pozostają odrębną aplikacją.

```powershell
.\.venv\Scripts\python.exe tools/build_package.py --version 0.1.0-test --sdk C:/Users/PC/OpenIHU/sdk
```

Generator tworzy ZIP i podgląd indeksu SPAppstore w development/build/;
nie aktualizuje publicznego indeksu i nie instaluje aplikacji. Gotowa paczka
startowa jest eksperymentalna i nie jest dopuszczona do instalacji w aucie.
Nie należy kopiować przykładowych/nieprzydzielonych danych na pojazd.

## Rozgrywka w samochodzie

Blokada jest w development/qml/SensusPanel.qml. Brak zweryfikowanego,
aktualnego i pozytywnego potwierdzenia postoju oznacza blokadę. Obecny SDK nie
udostępnia zweryfikowanego dostawcy tego stanu w tym projekcie. Na IHU
ten kod pokazuje tylko ekran statusu; na komputerze Desktop.qml uruchamia
samą grę. Nie ma obejścia, symulacji postoju w pakiecie ani modyfikacji firmware.
Potrzebna jest oddzielna integracja i walidacja źródła stanu przed dopuszczeniem
gry na pojeździe. Nie dodano jednostkowego testu mechanizmu blokady.

## Testy

```powershell
node --test tests/engine.test.js
.\.venv\Scripts\python.exe tests/desktop_layout_test.py
```

Testy silnika sprawdzają układy, fizykę, życie, bonusy, postęp i symulacje.
Opcjonalny test desktopowy Qt 6 sprawdza działania i geometrię interfejsu,
nie potwierdza zgodności z Qt 5.1 w aucie.
Test C++ layout.test.cpp dotyczy zakresu przydzielonego przez HMI, nie blokady gry.

## Prawa do kodu i dystrybucja

Własny silnik gry i grafika. Natywny host jest adaptacją istniejącego kodu projektu
użytkownika, opartego na OpenIHU i Display Sample aaayd oraz
niekomercyjnych fragmentach SPAppstore. Zachowano wszystkie noty i licencje
w development/licenses/. Projekt nie jest przeznaczony do komercyjnej dystrybucji
fragmentów objętych PolyForm Noncommercial bez dodatkowej zgody.
