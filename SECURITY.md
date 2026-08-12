# Security

Please report a security issue privately to the repository owner rather than opening a public issue with sensitive details.

Mindflow is a standalone browser app. Review downloaded copies before use and keep JSON backups of important spaces. API mode makes direct browser requests with a user-supplied key; this is convenient for a personal local tool but less secure than a server-side proxy. Use restricted and revocable keys, keep them session-only where possible, and never share a backup or screenshot that contains sensitive thoughts.

Custom remote endpoints must use HTTPS. Plain HTTP is accepted only for localhost development.
