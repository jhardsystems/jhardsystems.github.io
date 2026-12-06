// Todo o conteúdo do site num só sítio. Para alterar textos, contactos ou projetos, edite este ficheiro
// e volte a gerar o site (npm run build).

export const contact = {
  // WhatsApp em formato internacional, só dígitos (351 + número)
  whatsapp: "351928411213",
  whatsappLabel: "+351 928 411 213",
  // Endereço que recebe os pedidos do formulário: configure-o em public/enviar.php (constante DESTINO).
  email: "joaohenriqueaalves@gmail.com",
};

export const waLink = (text: string) =>
  `https://wa.me/${contact.whatsapp}?text=${encodeURIComponent(text)}`;

export type Service = { name: string; text: string; img: string; alt: string };

export const services: Service[] = [
  {
    name: "Sites de empresa",
    text: "Serviços, portefólio e contactos, rápidos no telemóvel e prontos para o Google.",
    img: "img/oliver-portefolio.webp",
    alt: "Página de portefólio do site da Oliver Painting, com filtros por tipo de obra",
  },
  {
    name: "Marcações online",
    text: "O cliente escolhe o serviço e uma hora livre; a equipa gere a agenda num painel.",
    img: "img/doublea-marcacao.webp",
    alt: "Os quatro passos da marcação online da barbearia DoubleA",
  },
  {
    name: "Pedidos de orçamento",
    text: "Um formulário recolhe sempre os mesmos dados e entrega-os prontos a responder, por exemplo no WhatsApp.",
    img: "img/oliver-orcamento.webp",
    alt: "Formulário de orçamento da Oliver Painting ao lado da pré-visualização da mensagem de WhatsApp",
  },
  {
    name: "Painéis de gestão",
    text: "Registos e estados no lugar de folhas de cálculo e cadernos.",
    img: "img/doublea-servicos.webp",
    alt: "Lista de serviços da DoubleA com duração e preço de cada um",
  },
  {
    name: "Lojas Shopify e e-commerce",
    text: "Lojas online com tema à medida, páginas de produto, pagamentos e envios; também lojas de dropshipping.",
    img: "img/setor-loja.webp",
    alt: "Saco de compras e caixa de envio em vidro azul e cerâmica",
  },
  {
    name: "Automações e integrações",
    text: "Ligar o site ao WhatsApp, ao email, a pagamentos ou a folhas de cálculo, para os dados não serem copiados à mão.",
    img: "img/oliver-orcamento.webp",
    alt: "Formulário de orçamento que prepara a mensagem de WhatsApp",
  },
  {
    name: "Alojamento e manutenção",
    text: "Domínio, SSL, cópias de segurança e alterações depois da entrega.",
    img: "img/oliver-inicio.webp",
    alt: "Página inicial do site da Oliver Painting no computador",
  },
];

// Setores para os quais a JHARD Systems desenvolve (ofertas, não clientes).
export type Sector = { id: string; name: string; text: string; items: string[]; img: string };
export const sectors: Sector[] = [
  {
    id: "lojas",
    name: "Lojas online, Shopify e dropshipping",
    text: "Lojas prontas a vender, com tema à medida e o processo de encomenda simples no telemóvel.",
    items: ["Temas Shopify à medida (Liquid)", "Lojas de dropshipping ligadas a fornecedores", "Páginas de produto e checkout", "Pagamentos, envios e emails automáticos"],
    img: "img/setor-loja.webp",
  },
  {
    id: "agendamento",
    name: "Barbearias, salões e clínicas",
    text: "Sistemas de agendamento em que o cliente marca sozinho e a equipa vê a agenda num painel.",
    items: ["Marcação online sem criar conta", "Agenda por profissional", "Cancelamento pelo próprio cliente", "Painel de serviços, preços e horários"],
    img: "img/setor-barbearia.webp",
  },
  {
    id: "restaurantes",
    name: "Restaurantes e cafés",
    text: "Menu sempre atualizado, reservas e pedidos sem chamadas a interromper o serviço.",
    items: ["Menu digital com QR code", "Reservas de mesa online", "Pedidos para levantar ou entregar", "Gestão de pratos, preços e esgotados"],
    img: "img/setor-restaurante.webp",
  },
  {
    id: "automoveis",
    name: "Stands de automóveis",
    text: "As viaturas em stock num catálogo fácil de filtrar, com pedidos que chegam já organizados.",
    items: ["Catálogo de viaturas com filtros", "Pedidos de test drive e de contacto", "Página própria para cada viatura", "Gestão de stock pelo painel"],
    img: "img/setor-automovel.webp",
  },
  {
    id: "servicos",
    name: "Pintura, obras e serviços ao domicílio",
    text: "Sites que mostram o trabalho feito e transformam visitas em pedidos de orçamento completos.",
    items: ["Portefólio de obras com filtros", "Pedido de orçamento por WhatsApp", "Área de serviço e pesquisas locais", "Registo e estado de cada orçamento"],
    img: "img/setor-servicos.webp",
  },
];

// Tecnologias com que a JHARD Systems trabalha.
export const tech = [
  "HTML e CSS", "JavaScript", "TypeScript", "React", "Next.js", "Node.js", "PHP", "Python", "SQL", "MySQL",
  "PostgreSQL", "Shopify e Liquid", "Tailwind CSS", "Three.js", "GSAP", "APIs e integrações",
];

export type Project = {
  id: string;
  name: string;
  title: string;
  state: string;
  problem: string;
  features: string[];
  tech: string[];
  shots: { src: string; alt: string; w: number; h: number }[];
  url: string; // texto mostrado na barra do navegador da captura
  demo: string; // demonstração online (GitHub Pages)
  code: string; // repositório público
};

// Para acrescentar um projeto: copie um objeto, altere os campos e coloque as capturas em public/img/.
export const projects: Project[] = [
  {
    id: "doublea",
    name: "DoubleA",
    title: "Site e marcações para uma barbearia em Braga",
    state: "Pronto para revisão, ainda não publicado",
    problem:
      "Marcar um corte sem telefonar nem criar conta, e dar à equipa um sítio para gerir a agenda.",
    features: [
      "Marcação em quatro passos, só com horas livres",
      "Proteção contra marcações sobrepostas",
      "Painel de serviços, horários e indisponibilidades",
      "Temas claro e escuro",
    ],
    tech: ["PHP 8.2", "MySQL", "HTML", "CSS", "JavaScript sem bibliotecas"],
    shots: [
      { src: "img/doublea-marcacao.webp", alt: "Os quatro passos da marcação online da DoubleA", w: 1440, h: 600 },
      { src: "img/doublea-servicos.webp", alt: "Lista de serviços da DoubleA com duração e preço provisório", w: 1440, h: 850 },
    ],
    url: "doublea · marcações",
    demo: "https://jhardsystems.github.io/doublea-barbearia/",
    code: "https://github.com/jhardsystems/doublea-barbearia",
  },
  {
    id: "oliver",
    name: "Oliver Painting",
    title: "Site de uma empresa de pintura em Braga",
    state: "Pronto para revisão, ainda não publicado",
    problem:
      "Mostrar serviços e obras e receber pedidos de orçamento com todos os dados de que a empresa precisa.",
    features: [
      "Formulário que prepara a mensagem no WhatsApp",
      "Portefólio com filtros e página por projeto",
      "Títulos, sitemap e dados para pesquisas locais",
      "Site estático, alojado sem servidor especial",
    ],
    tech: ["React 19", "Vite", "TypeScript", "Tailwind CSS 4", "Motion"],
    shots: [
      { src: "img/oliver-orcamento.webp", alt: "Formulário de orçamento da Oliver Painting com a pré-visualização da mensagem", w: 1440, h: 545 },
      { src: "img/oliver-portefolio.webp", alt: "Portefólio da Oliver Painting com filtros por categoria", w: 1440, h: 900 },
    ],
    url: "oliverpainting · orçamento",
    demo: "https://jhardsystems.github.io/oliver-painting/",
    code: "https://github.com/jhardsystems/oliver-painting",
  },
];

export const steps = [
  { name: "Conversa", text: "Explica o que quer resolver, por WhatsApp, chamada ou email." },
  { name: "Proposta escrita", text: "Recebe o que será feito, o preço e o que fica incluído, antes de começar." },
  { name: "Desenvolvimento", text: "Vê versões de pré-visualização no computador e no telemóvel e pede ajustes." },
  { name: "Publicação e acompanhamento", text: "O sistema fica no seu domínio, com um guia técnico; a manutenção mensal é opcional." },
];

export const faqs = [
  {
    q: "Quanto custa um sistema?",
    a: "Depende do que tem de fazer. O preço fica escrito na proposta, antes de qualquer trabalho começar.",
  },
  {
    q: "Posso atualizar o conteúdo depois?",
    a: "Sim. Cada projeto é entregue com um guia; com a manutenção mensal, as alterações são feitas pela JHARD Systems, a pedido.",
  },
  {
    q: "Onde fica alojado?",
    a: "No alojamento que preferir. Os projetos atuais foram preparados para alojamento partilhado, como a HostGator.",
  },
];
