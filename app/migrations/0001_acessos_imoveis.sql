ALTER TABLE vinculos ADD CONSTRAINT vinculos_usuario_imobiliaria
  UNIQUE (usuario_id, imobiliaria_id);
--> statement-breakpoint
CREATE TABLE acessos_imoveis (
  usuario_id text NOT NULL,
  imobiliaria_id text NOT NULL,
  carteira_id text NOT NULL,
  PRIMARY KEY (usuario_id, imobiliaria_id, carteira_id),
  FOREIGN KEY (usuario_id, imobiliaria_id)
    REFERENCES vinculos (usuario_id, imobiliaria_id) ON DELETE CASCADE,
  FOREIGN KEY (imobiliaria_id, carteira_id)
    REFERENCES carteiras (imobiliaria_id, id) ON DELETE CASCADE
);
--> statement-breakpoint
ALTER TABLE acessos_imoveis ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
CREATE POLICY acessos_imoveis_por_imobiliaria ON acessos_imoveis FOR SELECT TO portal
  USING (imobiliaria_id = current_setting('gpanosso.imobiliaria_id', true));
--> statement-breakpoint
GRANT SELECT ON acessos_imoveis TO portal;
