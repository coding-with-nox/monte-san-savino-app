# SPEC-NNN: <Title>

| Field | Value |
|---|---|
| Status | Draft |
| Date | YYYY-MM-DD |
| Requested by | <name or role> |
| Request type | Visual / Non-visual / Both |
| Visual target | [target.html](target.html) |
| Constitution | [constitution.md](../../constitution.md) / Not available |

<!-- Write all text in ASD-STE100 (see references/ste-rules.md). Delete these comments. -->

## 1. Intent

<!-- 1 to 3 sentences. Why the user needs this. No technical solution. -->

## 2. Scope

**In scope:**

- ...

**Out of scope:**

- ...

## 3. Users and stories

<!-- One story for each user goal. -->

- **US-1:** As a <role>, I want <goal>, so that <benefit>.

## 4. Requirements

<!-- One requirement for each line. Use EARS patterns with "must":
     Ubiquitous:   FR-n: The system must <response>.
     Event:        FR-n: WHEN <event>, the system must <response>.
     State:        FR-n: WHILE <state>, the system must <response>.
     Unwanted:     FR-n: IF <condition>, THEN the system must <response>.
     Optional:     FR-n: WHERE <feature is present>, the system must <response>.
     Mark a guess with (TO CONFIRM) and add an [OPEN-n] item. -->

| ID | Story | Requirement |
|---|---|---|
| FR-1 | US-1 | WHEN <event>, the system must <response>. |

## 5. Acceptance criteria

<!-- One or more for each FR. Each AC becomes one automated test. -->

**AC-1 (FR-1)**

- **Given** <start condition>
- **When** <action>
- **Then** <result that you can see or measure>

## 6. Edge cases and errors

| ID | Case | Expected behavior | FR |
|---|---|---|---|
| EC-1 | Empty input | ... | FR-1 |
| EC-2 | Invalid value | ... | |
| EC-3 | No results | ... | |
| EC-4 | No permission | ... | |
| EC-5 | Limit values | ... | |
| EC-6 | System error (timeout, service not available) | ... | |

## 7. Non-functional requirements

<!-- Only values that you can measure. Delete the section if there are none. -->

| ID | Requirement | Value | How to measure |
|---|---|---|---|
| NFR-1 | ... | ... | ... |

## 8. Constraints

<!-- From constitution.md and from the user. -->

- ...

## 9. Visual target

File: [target.html](target.html)

| Element / view | FR |
|---|---|
| ... | FR-1 |

## 10. Open points

<!-- The spec cannot be Approved while this list has items. -->

- **[OPEN-1]** <question> — Options: A / B. Effect: FR-n.

## 11. Glossary

| Term | Meaning |
|---|---|
| ... | ... |

## 12. Change log

| Date | IDs | Change | Reason |
|---|---|---|---|
| YYYY-MM-DD | All | First draft | New request |
