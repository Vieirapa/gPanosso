export const contas = {
  ipe: {
    id: "usuario-ipe",
    nome: "Marina Alves",
    email: "marina@ipe.example",
    senha: "Ipê-demo-2026",
    imobiliaria: { id: "ipe", nome: "Ipê Imóveis" },
    imoveis: ["Edifício Ipê · Apto 302", "Vila Jardim · Casa 14"],
  },
  horizonte: {
    id: "usuario-horizonte",
    nome: "Lucas Reis",
    email: "lucas@horizonte.example",
    senha: "Horizonte-demo-2026",
    imobiliaria: { id: "horizonte", nome: "Horizonte Imóveis" },
    imoveis: ["Residencial Horizonte · Apto 204"],
  },
} as const;
