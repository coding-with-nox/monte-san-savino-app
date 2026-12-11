# ASD-STE100 rules for specification.md

Apply to every sentence of the spec and of the constitution. Technical names (product names, field names,
endpoints, UI labels) are permitted as they are.

## Words

- Use only approved words, with their approved meaning and part of speech. One word = one meaning.
  - Example: "close" = a verb (to close a dialog). Do not use "close" as an adjective ("near").
- Use the same term for the same thing in all the spec. Put each domain term in the Glossary (§11).
- Modal verbs: use **must** (obligation), **can** (possibility). Do not use "shall", "should", "may", "will" for
  requirements.
- Do not use phrasal verbs: "set up" → "install / configure"; "fill in" → "enter"; "carry out" → "do".
- Do not use "-ing" forms as nouns or adjectives: "the loading of data" → "when the system loads the data".
- Use simple tenses only: present, past, future ("is", "was", "will be"). Present is the default.
- Do not use contractions ("don't" → "do not").
- Use articles ("the", "a") and demonstratives where English permits them. Do not delete them to make text short.

Common replacements:

| Do not use | Use |
|---|---|
| shall, should | must |
| allow, enable | let / permit |
| display, show (noun) | show (verb) |
| ensure | make sure |
| perform, execute | do |
| utilize, leverage | use |
| prior to | before |
| in order to | to |
| via | through / with |
| e.g., i.e. | for example / that is |
| user-friendly, fast, easy | write the measurable result |

## Sentences

- **Procedural** sentence (instruction, step, Given/When/Then line): max **20 words**.
- **Descriptive** sentence (requirement, intent, explanation): max **25 words**.
- One instruction or one idea for each sentence. Two actions → two sentences, unless they occur at the same time.
- Active voice. Write who does the action: "The system shows an error message", not "An error message is shown".
- Instructions start with a verb in the imperative: "Enter the order number."
- Write warnings and cautions first, before the step they apply to.

## Paragraphs and lists

- Max **6 sentences** for each paragraph. One topic for each paragraph.
- Use a vertical list for a sequence or for items that are equal.
- Write numbers as digits. Write units after the number: "5 s", "10 MB", "200 ms".

## Quick check (each sentence)

1. Are all words approved, with one meaning?
2. Is it active voice, with a clear subject?
3. Is it 20 words or less (procedural) or 25 words or less (descriptive)?
4. Does it contain only one idea?
5. Can a tester verify it?
