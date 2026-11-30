CREATE TABLE "user" (
  id text PRIMARY KEY,
  name text NOT NULL,
  email text NOT NULL UNIQUE,
  "emailVerified" boolean NOT NULL DEFAULT false,
  image text,
  "createdAt" timestamp NOT NULL DEFAULT now(),
  "updatedAt" timestamp NOT NULL DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE session (
  id text PRIMARY KEY,
  token text NOT NULL UNIQUE,
  "expiresAt" timestamp NOT NULL,
  "createdAt" timestamp NOT NULL DEFAULT now(),
  "updatedAt" timestamp NOT NULL DEFAULT now(),
  "ipAddress" text,
  "userAgent" text,
  "userId" text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE
);
--> statement-breakpoint
CREATE TABLE account (
  id text PRIMARY KEY,
  "accountId" text NOT NULL,
  "providerId" text NOT NULL,
  "userId" text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
  "accessToken" text,
  "refreshToken" text,
  "idToken" text,
  "accessTokenExpiresAt" timestamp,
  "refreshTokenExpiresAt" timestamp,
  scope text,
  password text,
  "createdAt" timestamp NOT NULL DEFAULT now(),
  "updatedAt" timestamp NOT NULL DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE verification (
  id text PRIMARY KEY,
  identifier text NOT NULL,
  value text NOT NULL,
  "expiresAt" timestamp NOT NULL,
  "createdAt" timestamp NOT NULL DEFAULT now(),
  "updatedAt" timestamp NOT NULL DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE imobiliarias (id text PRIMARY KEY, nome text NOT NULL);
--> statement-breakpoint
CREATE TABLE vinculos (
  usuario_id text PRIMARY KEY REFERENCES "user"(id) ON DELETE CASCADE,
  imobiliaria_id text NOT NULL REFERENCES imobiliarias(id),
  ativo boolean NOT NULL DEFAULT true
);
--> statement-breakpoint
CREATE TABLE carteiras (
  imobiliaria_id text NOT NULL REFERENCES imobiliarias(id),
  id text NOT NULL,
  nome text NOT NULL,
  PRIMARY KEY (imobiliaria_id, id)
);
--> statement-breakpoint
CREATE TYPE situacao_imovel AS ENUM ('locado', 'disponivel', 'preparacao');
--> statement-breakpoint
CREATE TABLE imoveis (
  imobiliaria_id text NOT NULL,
  id text NOT NULL,
  carteira_id text NOT NULL,
  nome text NOT NULL,
  tipo text NOT NULL,
  bairro text NOT NULL,
  area integer NOT NULL,
  aluguel_centavos integer NOT NULL,
  situacao situacao_imovel NOT NULL,
  PRIMARY KEY (imobiliaria_id, id),
  FOREIGN KEY (imobiliaria_id, carteira_id) REFERENCES carteiras(imobiliaria_id, id)
);
--> statement-breakpoint
ALTER TABLE carteiras ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE imoveis ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
CREATE POLICY carteiras_por_imobiliaria ON carteiras FOR SELECT TO portal
  USING (imobiliaria_id = current_setting('gpanosso.imobiliaria_id', true));
--> statement-breakpoint
CREATE POLICY imoveis_por_imobiliaria ON imoveis FOR SELECT TO portal
  USING (imobiliaria_id = current_setting('gpanosso.imobiliaria_id', true));
--> statement-breakpoint
GRANT SELECT ON "user", account, imobiliarias, vinculos, carteiras, imoveis TO portal;
--> statement-breakpoint
GRANT SELECT, INSERT, UPDATE, DELETE ON session TO portal;
