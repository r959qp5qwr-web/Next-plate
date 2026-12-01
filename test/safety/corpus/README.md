# Frozen typed-text corpus (owner decision, 1 Dec: "Token-only net, frozen corpus")

These files are the strings the independent safety auditors wrote across audits 31 to 34, plus the ask lists
used to measure over-reading. They are fixed. A builder does not edit, add to or reorder them; SHA256SUMS in
this folder is checked by the typed-text tests, and a change to any file fails them.
The coordinator adds files here only after an audit, with a new SHA256SUMS line.

The strings in the audit31 to audit34 t*.json lists carry the expected class of each group (refer, urgent, hold, control).
The audit34 asks and u files, and r18m-diabetic-asks.txt, are strings that must stay planned unless a list says otherwise.
