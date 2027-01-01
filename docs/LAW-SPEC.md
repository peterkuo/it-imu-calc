# LAW-SPEC: Italy 2026 IMU Property Tax (Rendita × 1.05 × 160; Prima Casa Exemption & 0.86%–1.06%) (`it-imu-calc`)

## 1. Metadata & Effective Window
- **App Slug**: `it-imu-calc`
- **Jurisdiction**: Italy (IT — Ministero dell'Economia e delle Finanze / Comuni)
- **Statute / Scheme**: Legge 160/2019 Art. 1 Commi 738–783 — Taxable Base = Rendita Catastale × 1.05 × 160 (Residential Group A excl. A/10); Full Exemption for Non-Luxury Primary Residence (*Abitazione Principale* A/2–A/7); Luxury Primary Residence (A/1, A/8, A/9) Taxed With €200 Deduction; Second Homes Base Rate 0.86% Up to 1.06% Municipal Cap (Paid in 2 Installments: 16 June & 16 December)
- **Active Law Window**: `2026-01-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-15`
- **Currency & Rounding**: EUR (€); rounded half-up to 2 decimal places (`r2`).
- **R0 Status**: `R0-VERIFIED`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Dipartimento delle Finanze (MEF / finanze.gov.it) | IMU — Imposta Municipale Propria (Base imponibile rendita × 1,05 × 160; esenzione abitazione principale non di lusso; aliquota 0,86 %–1,06 %) | https://www.finanze.gov.it/it/fiscalita-regionale-e-locale/Imposta-municipale-propria-IMU/ |
| S2 | Normattiva | Legge 27 dicembre 2019, n. 160 (Art. 1 commi 740–754 — Disciplina Nuova IMU) | https://www.normattiva.it/ |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `renditaCatastaleEur` | number | `> 0` | `1000` | Official cadastral income (*rendita catastale*) in EUR. |
| `isPrimaryResidence` | boolean | `true` \| `false` | `false` | `true` + non-luxury (`A/2–A/7`) -> **`€0.00`** exempt. |
| `isLuxuryCategory` | boolean | `true` \| `false` | `false` | `true` for categories `A/1`, `A/8`, `A/9` (taxable even as primary residence, minus `€200` statutory deduction). |
| `municipalRatePct` | number | `0..1.14` | `1.06` | Municipal IMU rate (`0.86%` base / `1.06%` standard cap for second homes; `0.50%–0.60%` for luxury primary). |
| `ownershipSharePct` | number | `0..100` | `100` | Co-ownership percentage (`%`). |
| `monthsOwned` | integer | `1..12` | `12` | Months of possession during the calendar year. |

### 3.2 Core Statutory Constants (Legge 160/2019, S1, S2)
1. **Revaluation**: `renditaCatastaleEur × 1.05`.
2. **Residential Multiplier (Group A excl. A/10)**: **`160`** (`taxableBase = rendita × 1.05 × 160 = rendita × 168`).
3. **Exempt Primary Residence**: Non-luxury (`isPrimaryResidence && !isLuxuryCategory`) -> **`€0.00`**.
4. **Luxury Primary Residence Deduction**: **`€200.00`** pro-rated by months (`€200 × monthsOwned / 12`).

### 3.3 Exact Calculation Algorithm
```text
if isPrimaryResidence and not isLuxuryCategory:
  annualImuEur = 0
else:
  baseImponibile = renditaCatastaleEur * 1.05 * 160
  rawImu = baseImponibile * (municipalRatePct / 100) * (ownershipSharePct / 100) * (monthsOwned / 12)
  deduction = (isPrimaryResidence and isLuxuryCategory) ? (200 * monthsOwned / 12) : 0
  annualImuEur = round2(max(0, rawImu - deduction))
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (Non-luxury primary residence A/2, rendita €1,000 -> exempt €0.00)**: `renditaCatastaleEur=1000, isPrimaryResidence=true, isLuxuryCategory=false, annualImuEur=0` (S1).
2. **Case 2 (Second home, rendita €1,000, 100%, 12m, 1.06% -> base €168,000 × 1.06% = €1,780.80)**: `renditaCatastaleEur=1000, isPrimaryResidence=false, municipalRatePct=1.06, ownershipSharePct=100, monthsOwned=12, baseImponibile=168000, annualImuEur=1780.8` (S1).
3. **Case 3 (Second home, rendita €1,000, 0.86% base rate -> €168,000 × 0.86% = €1,444.80)**: `renditaCatastaleEur=1000, isPrimaryResidence=false, municipalRatePct=0.86, annualImuEur=1444.8` (S1).
4. **Case 4 (50% co-owner for 6 months, rendita €1,000, 1.06% -> €1,780.80 × 0.5 × 0.5 = €445.20)**: `renditaCatastaleEur=1000, isPrimaryResidence=false, municipalRatePct=1.06, ownershipSharePct=50, monthsOwned=6, annualImuEur=445.2` (S2).
5. **Case 5 (Luxury primary residence A/1, rendita €2,000, 0.60%, 100%, 12m -> base €336,000 × 0.60% = €2,016 - €200 deduction = €1,816.00)**: `renditaCatastaleEur=2000, isPrimaryResidence=true, isLuxuryCategory=true, municipalRatePct=0.60, annualImuEur=1816` (S1, S2).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `implementation-bug` | Independent R0 audit found `calc.js` matches Cases 2–5 exact IMU amounts, but omits an `isPrimaryResidence` toggle so non-luxury primary residence never computes €0.00 exempt. | S1, S2 |
| 2027-01-01 | antigravity-t3-low | `verified-enacted-in-force` | Upgraded `it-imu-calc` to `calculator-kit v1.2` (`v1.1.0-shell`, `v003`), added explicit `isPrimaryResidence` & `isLuxuryCategory` controls so non-luxury primary residences compute exact `€0.00` exempt and luxury primary residences (A/1, A/8, A/9) apply exact `€200 × monthsOwned / 12` deduction in BigInt EUR cents with `HALF_UP` rounding, plus 34 independent Oracles and 8/8 hard gates. | S1, S2 |
