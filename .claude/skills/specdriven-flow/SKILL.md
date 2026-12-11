---
name: specdriven-flow
description: Fasi Specify + Clarify dello standard spec-driven (specdriven.ai). Da una richiesta dell'utente, con un'intervista a giri, produce in specs/NNN-slug/ il file specification.md in inglese ASD-STE100 (Simplified Technical English) e un obiettivo grafico cliccabile (mockup HTML se la richiesta è visuale; diagramma di flusso/sequenza + prima/dopo + esempi input→output se non lo è). Lo sviluppo parte solo da spec e obiettivo approvati. Usare quando l'utente lancia /specdriven-flow, chiede «scrivi la spec», «prepariamo le specifiche», «specification.md», «spec-driven da zero», «fammi le domande e poi la spec», o descrive una funzione nuova da sviluppare senza spec esistente.
---

# specdriven-flow: specification.md + obiettivo grafico, prima del codice

Copre le fasi **1 Specify** e **2 Clarify** di specdriven.ai, più l'obiettivo grafico. Il risultato è l'input
obbligatorio dello sviluppo (fasi Plan → Tasks → Implement).

```
0 Constitution ─► 1 Specify ─► 2 Clarify ─► Visual target ─► GATE approvazione ─► Plan / Tasks / Implement
 (se manca:        bozza spec    giri di       mockup o           utente                (fuori da questa skill)
  proporla)                       domande       diagrammi
```

## File prodotti

```
constitution.md                     radice del progetto, una volta sola (vedi Passo 0)
specs/NNN-slug/
  specification.md                  template: templates/specification.md
  target.html                       obiettivo grafico cliccabile, autonomo (template: templates/target.html)
```

- `NNN` = numero progressivo a 3 cifre (primo libero in `specs/`). `slug` = 2-4 parole inglesi, minuscolo, trattini.
- Se il progetto ha già una convenzione per le spec, usarla e dirlo all'utente.
- Niente commit. Si committa solo su richiesta.

## Passo 0 · Constitution

1. Cercare `constitution.md` nella radice. Se c'è: leggerla, i suoi vincoli vanno in §8 della spec.
2. Se manca: proporre di crearla. Derivarla da CLAUDE.md, README, file di build (stack, versioni, convenzioni,
   regole di sicurezza) con `templates/constitution.md`. Mostrarla, farla approvare una volta, poi salvarla.
3. Se l'utente rifiuta: usare CLAUDE.md come vincoli e andare avanti.

## Passo 1 · Specify (bozza)

1. Leggere solo il codice e i documenti che servono a capire **com'è oggi** la parte toccata (nomi di schermate,
   campi, endpoint, regole). Niente scansione di tutto il repository.
2. Classificare la richiesta: **visuale** (cambia qualcosa che l'utente vede) o **non visuale** (API, job,
   integrazione, dati). Una richiesta può essere tutte e due.
3. Scrivere la bozza di `specification.md` dal template. Status: `Draft`.
4. Tutto quello che la richiesta non dice e che cambia il comportamento → `[OPEN-n]` in §10, **mai** deciso a
   intuito. Un'ipotesi necessaria per andare avanti va nel requisito con `(TO CONFIRM)` e ha anche il suo `[OPEN-n]`.

## Passo 2 · Clarify (intervista a giri)

- Un giro = una chiamata `AskUserQuestion`, **max 4 domande**, ognuna con 2-4 opzioni concrete. L'opzione
  consigliata va per prima con «(Recommended)».
- Domande in italiano (l'utente parla italiano); le risposte si scrivono nella spec in inglese STE.
- Ordine delle domande, dalla più alla meno costosa da sbagliare:
  1. Scopo e utenti (chi, perché, cosa resta fuori)
  2. Comportamento principale (eventi, risposte, dati)
  3. Casi limite: vuoto, non valido, nessun risultato, permessi mancanti, valori ai bordi, errori di sistema
  4. Valori non funzionali misurabili (tempi, volumi, limiti)
  5. Aspetto (solo se visuale): disposizione, testi, stati
- Dopo ogni giro: aggiornare la spec, chiudere gli `[OPEN-n]` risolti (spostarli nel Change log), aprirne di nuovi
  se le risposte li creano.
- Fine dell'intervista: §10 vuota, oppure l'utente dice di fermarsi (gli `[OPEN-n]` restanti restano visibili e la
  spec **non** può passare ad `Approved`).
- Non fare domande la cui risposta si trova nel codice o nella constitution.

## Passo 3 · Obiettivo grafico (`target.html`)

Un solo file HTML **autonomo** (stile e script dentro, nessuna dipendenza esterna, si apre con doppio clic),
**cliccabile**: navigazione tra viste e stati, senza logica reale. Partire da `templates/target.html`.

**Richiesta visuale → mockup cliccabile**
- Una vista per schermata; i pulsanti e i link portano alla vista giusta.
- Ogni schermata ha il selettore di stato con gli stati che la spec descrive (pieno, vuoto, errore di validazione,
  nessun risultato, permesso negato, caricamento).
- Aspetto della **applicazione reale**: guardare schermate esistenti, componenti, colori, testi. Non una pagina
  generica.
- Dati di esempio realistici nella lingua dell'interfaccia. Niente «lorem ipsum».

**Richiesta non visuale → tre viste**
1. **Flusso / sequenza**: SVG inline con attori, chiamate, dati che passano; il punto di arrivo evidenziato.
   Cliccando un passo si vede il dettaglio (payload, regola, FR collegato).
2. **Prima / dopo**: stato attuale e stato obiettivo affiancati, differenze marcate.
3. **Esempi input → output**: tabella di casi concreti (input, output atteso, errore atteso). Ogni riga porta l'AC
   che verifica.

**Per tutte e due**
- Ogni elemento nuovo o cambiato porta un'etichetta `FR-n` cliccabile che mostra il testo del requisito.
- Legenda finale «elemento → FR-n». Ogni FR con effetto visibile deve comparire almeno una volta.
- Solo quello che chiede la spec. Niente funzioni «già che ci siamo».
- Il link a `target.html` e la legenda vanno anche in §9 della spec.

## Passo 4 · Controllo STE e coerenza (prima di mostrare)

Applicare `references/ste-rules.md` a ogni frase della spec. Poi verificare:

- [ ] Ogni FR ha almeno un AC. Ogni AC cita il suo FR.
- [ ] Ogni FR si verifica guardando il software o un test. Niente «fast», «easy», «user-friendly».
- [ ] Nessuna scelta tecnica nei FR (tabelle, classi, librerie vanno in Plan, non qui).
- [ ] Ogni caso limite in §6 ha il suo comportamento atteso.
- [ ] Ogni termine di dominio è in §11 e ha un solo significato.
- [ ] Ogni FR visibile compare in `target.html`.

## Passo 5 · Gate di approvazione

1. Mostrare all'utente: percorso della spec, elenco FR/AC, `[OPEN-n]` restanti, e `target.html`
   (con lo strumento di anteprima HTML disponibile, altrimenti il percorso assoluto del file).
2. Correzioni dell'utente: **prima** la spec, poi `target.html`. Una riga nel Change log per ogni modifica.
3. Approvazione esplicita → `Status: Approved`, data nel Change log.
4. Solo dopo: lo sviluppo. Suggerire il passo successivo (Plan → Tasks → Implement) con il
   percorso della spec come input. Il codice non deve fare niente che la spec non dice; ogni AC diventa un test.

## Modifiche dopo l'approvazione

Una richiesta di modifica rientra dal Passo 1 sulla stessa cartella: aggiornare FR/AC (i numeri non si riusano e
non si rinumerano; un FR tolto resta nel Change log come «removed»), poi `target.html`, poi di nuovo il gate.
