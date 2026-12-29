# Security and privacy

A scene is executable JavaScript. Review source files before rendering them. Use a separate directory containing only trusted scene code and authorized assets. Keep secrets, credentials and private media outside the served directory. Avoid symbolic links to private files.

The preview server is intended for local use. Keep it bound to loopback. Use a current Chromium build and current Python dependencies. Do not expose the renderer as a public service that accepts arbitrary projects.

Report a security issue privately to the repository owner using GitHub private vulnerability reporting if available, or another private contact channel. Do not put sensitive files, account details or working exploits into a public issue.
