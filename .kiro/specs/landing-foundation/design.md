# Design

The landing page uses a photographic exterior, layered CSS fog and silhouettes, and optional synthesized wind audio. The entry panel opens a modal repository ledger or installation picker.

The repository API validates GitHub URLs and connects only to the configured GitHub endpoints. The REST client manages timeouts, rate-limit hints and pagination. The repository route collects independent section results so one failed collection can be retried. The authenticated picker pages through accessible installations and their repositories.

OAuth uses state, PKCE, an expiring encrypted flow cookie and an encrypted session cookie. Only the server reads the session token. The root repository provider exposes typed selection data to future room components.
