import type { DynamicFormField, ThemeConfig } from '../../shared/types/form-fields'

export const DEMO_EMAIL = 'admin@formforge.demo'
export const DEMO_PASSWORD = 'senha123'
export const DEMO_INSTITUTION = {
  name: 'UniForma',
  url: 'https://uniforma.example.com',
}

export type LandingPageStatus = 'DRAFT' | 'PUBLISHED' | 'UNPUBLISHED'

export type SeedField = DynamicFormField

type FieldInput = {
  id: string
  label: string
  type: DynamicFormField['type']
  required?: boolean
  placeholder?: string
  options?: string[]
  validation?: DynamicFormField['validation']
}

function fields(...items: FieldInput[]): DynamicFormField[] {
  return items.map((item, order) => ({
    id: item.id,
    label: item.label,
    type: item.type,
    required: item.required ?? false,
    placeholder: item.placeholder,
    options: item.options,
    validation: item.validation,
    order,
  }))
}

const nome = (id: string): FieldInput => ({
  id,
  label: 'Nome completo',
  type: 'text',
  required: true,
  placeholder: 'Como aparece no seu documento',
  validation: { minLength: 3, maxLength: 120 },
})

const email = (id: string): FieldInput => ({
  id,
  label: 'E-mail',
  type: 'email',
  required: true,
  placeholder: 'voce@email.com',
})

const telefone = (id: string, required = false): FieldInput => ({
  id,
  label: 'Telefone com WhatsApp',
  type: 'phone',
  required,
  placeholder: '(81) 99999-9999',
})

const cpf = (id: string, required = true): FieldInput => ({
  id,
  label: 'CPF',
  type: 'cpf',
  required,
  placeholder: '000.000.000-00',
})

export const inscricaoPadraoFields = fields(
  nome('fld_nome'),
  email('fld_email'),
  telefone('fld_telefone'),
  cpf('fld_cpf'),
  {
    id: 'fld_nascimento',
    label: 'Data de nascimento',
    type: 'text',
    placeholder: 'DD/MM/AAAA',
    validation: {
      regexPattern: '^\\d{2}/\\d{2}/\\d{4}$',
      regexErrorMessage: 'Use o formato DD/MM/AAAA',
    },
  },
  {
    id: 'fld_cidade',
    label: 'Cidade',
    type: 'text',
    placeholder: 'Onde você mora',
  },
)

export const eventoRapidoFields = fields(
  {
    id: 'fld_evt_nome',
    label: 'Nome',
    type: 'text',
    required: true,
    placeholder: 'Seu nome',
  },
  email('fld_evt_email'),
  {
    id: 'fld_evt_interesse',
    label: 'Como ficou sabendo do evento?',
    type: 'select',
    options: ['Instagram', 'Indicação', 'Site da UniForma', 'Outro'],
  },
)

export const processoSeletivoFields = fields(
  nome('fld_ps_nome'),
  email('fld_ps_email'),
  cpf('fld_ps_cpf'),
  {
    id: 'fld_ps_matricula',
    label: 'Número de matrícula',
    type: 'text',
    required: true,
    placeholder: '8 dígitos',
    validation: {
      regexPattern: '^\\d{8}$',
      regexErrorMessage: 'A matrícula deve ter 8 dígitos',
    },
  },
  {
    id: 'fld_ps_curso',
    label: 'Curso de interesse',
    type: 'select',
    required: true,
    options: ['Administração', 'Ciência da Computação', 'Design', 'Pedagogia', 'Enfermagem'],
  },
  {
    id: 'fld_ps_turno',
    label: 'Turno pretendido',
    type: 'radio',
    required: true,
    options: ['Manhã', 'Tarde', 'Noite'],
  },
  {
    id: 'fld_ps_nota',
    label: 'Nota do ensino médio',
    type: 'number',
    required: true,
    placeholder: 'De 0 a 10',
  },
  {
    id: 'fld_ps_motivacao',
    label: 'Por que você quer estudar na UniForma?',
    type: 'textarea',
    required: true,
    placeholder: 'Conte um pouco sobre seus objetivos',
    validation: { minLength: 20, maxLength: 600 },
  },
)

export const pesquisaInteresseFields = fields(
  nome('fld_pi_nome'),
  email('fld_pi_email'),
  {
    id: 'fld_pi_area',
    label: 'Área de interesse',
    type: 'radio',
    required: true,
    options: ['Tecnologia', 'Gestão', 'Educação', 'Saúde', 'Artes'],
  },
  {
    id: 'fld_pi_formato',
    label: 'Formato preferido',
    type: 'select',
    options: ['Presencial', 'Online', 'Híbrido'],
  },
  {
    id: 'fld_pi_experiencia',
    label: 'Anos de experiência na área',
    type: 'number',
    placeholder: '0 se estiver começando',
  },
  {
    id: 'fld_pi_expectativa',
    label: 'O que você espera aprender?',
    type: 'textarea',
    placeholder: 'Descreva suas expectativas',
    validation: { maxLength: 400 },
  },
  {
    id: 'fld_pi_novidades',
    label: 'Quero receber novidades da UniForma',
    type: 'checkbox',
  },
)

export const acessibilidadeFields = fields(
  nome('fld_ac_nome'),
  email('fld_ac_email'),
  telefone('fld_ac_telefone', true),
  {
    id: 'fld_ac_necessidade',
    label: 'Precisa de algum recurso de acessibilidade?',
    type: 'radio',
    required: true,
    options: ['Não', 'Intérprete de Libras', 'Material ampliado', 'Acesso para cadeira de rodas', 'Outro'],
  },
  {
    id: 'fld_ac_detalhes',
    label: 'Descreva o apoio necessário',
    type: 'textarea',
    placeholder: 'Conte como podemos ajudar',
    validation: { maxLength: 500 },
  },
  {
    id: 'fld_ac_acompanhante',
    label: 'Vou participar com acompanhante',
    type: 'checkbox',
  },
)

export type OfferSeed = {
  key: string
  title: string
  summary: string | null
  locationOrFormat: string | null
  maxSlots: number | null
  formFieldsSchema: DynamicFormField[]
  submissionCount: number
  /** Inscrições vinculadas a versões anteriores, por número da versão. */
  historicalSubmissions?: Record<number, number>
}

export type VersionSeed = {
  versionNumber: number
  publishedDaysAgo: number
  title?: string
  description?: string
  offers: Array<{
    key: string
    title?: string
    summary?: string | null
    formFieldsSchema?: DynamicFormField[]
  }>
}

export type PageSeed = {
  title: string
  slug: string
  description: string
  status: LandingPageStatus
  themeConfig: Required<ThemeConfig>
  totalViews: number
  offers: OfferSeed[]
  versions?: VersionSeed[]
  submissionsOlderThanDays?: number
}

function theme(
  primaryColor: string,
  secondaryColor: string,
  backgroundColor: string,
  textColor = '#171717',
): Required<ThemeConfig> {
  return { primaryColor, secondaryColor, backgroundColor, textColor }
}

const oficinaVueFields = fields(
  nome('fld_vue_nome'),
  email('fld_vue_email'),
  telefone('fld_vue_telefone'),
  {
    id: 'fld_vue_turno',
    label: 'Turno preferido',
    type: 'select',
    required: true,
    options: ['Manhã', 'Tarde', 'Noite'],
  },
  {
    id: 'fld_vue_nivel',
    label: 'Qual é o seu nível em programação?',
    type: 'radio',
    required: true,
    options: ['Iniciante', 'Intermediário', 'Avançado'],
  },
  {
    id: 'fld_vue_notebook',
    label: 'Vou levar meu notebook',
    type: 'checkbox',
  },
)

const oficinaVueFieldsV1 = fields(
  nome('fld_vue_nome'),
  email('fld_vue_email'),
  {
    id: 'fld_vue_empresa',
    label: 'Empresa ou instituição',
    type: 'text',
    placeholder: 'Opcional',
  },
)

const oficinaVueFieldsV2 = fields(
  nome('fld_vue_nome'),
  email('fld_vue_email'),
  telefone('fld_vue_telefone'),
  {
    id: 'fld_vue_turno',
    label: 'Turno preferido',
    type: 'select',
    required: true,
    options: ['Manhã', 'Noite'],
  },
)

const iaFields = fields(
  {
    id: 'fld_ia_nome',
    label: 'Nome',
    type: 'text',
    required: true,
  },
  email('fld_ia_email'),
  {
    id: 'fld_ia_origem',
    label: 'Como ficou sabendo da palestra?',
    type: 'select',
    options: ['Instagram', 'Indicação', 'Site da UniForma', 'Professor'],
  },
  {
    id: 'fld_ia_pergunta',
    label: 'Qual pergunta você gostaria de fazer ao palestrante?',
    type: 'textarea',
    placeholder: 'Opcional',
    validation: { maxLength: 300 },
  },
)

const dadosFields = fields(
  nome('fld_dados_nome'),
  email('fld_dados_email'),
  {
    id: 'fld_dados_vinculo',
    label: 'Vínculo com a UniForma',
    type: 'radio',
    required: true,
    options: ['Aluno', 'Ex-aluno', 'Professor', 'Comunidade externa'],
  },
  {
    id: 'fld_dados_idade',
    label: 'Idade',
    type: 'number',
    required: true,
  },
)

const excelFields = fields(
  ...inscricaoPadraoFields,
  {
    id: 'fld_excel_novidades',
    label: 'Aceito receber novidades sobre cursos',
    type: 'checkbox',
  },
  {
    id: 'fld_excel_objetivo',
    label: 'Como pretende usar o Excel?',
    type: 'textarea',
    placeholder: 'Ex.: organizar planilhas do trabalho',
    validation: { maxLength: 300 },
  },
)

const programacaoFields = fields(
  nome('fld_prog_nome'),
  email('fld_prog_email'),
  cpf('fld_prog_cpf'),
  {
    id: 'fld_prog_experiencia',
    label: 'Já programou antes?',
    type: 'radio',
    required: true,
    options: ['Nunca', 'Um pouco', 'Sim, com frequência'],
  },
  {
    id: 'fld_prog_linguagem',
    label: 'Linguagem que gostaria de conhecer',
    type: 'select',
    options: ['JavaScript', 'Python', 'Java', 'Ainda não sei'],
  },
)

const marketingFields = fields(
  nome('fld_mkt_nome'),
  email('fld_mkt_email'),
  telefone('fld_mkt_telefone', true),
  {
    id: 'fld_mkt_atuacao',
    label: 'Área de atuação',
    type: 'text',
    placeholder: 'Ex.: comércio, educação, autônomo',
  },
  {
    id: 'fld_mkt_canais',
    label: 'Canal que mais usa para divulgar',
    type: 'select',
    options: ['Instagram', 'WhatsApp', 'Site', 'Indicação'],
  },
)

const graduacaoFields = processoSeletivoFields

const tecnicoFields = fields(
  nome('fld_tec_nome'),
  email('fld_tec_email'),
  cpf('fld_tec_cpf'),
  telefone('fld_tec_telefone', true),
  {
    id: 'fld_tec_curso',
    label: 'Curso técnico',
    type: 'select',
    required: true,
    options: ['Informática', 'Administração', 'Enfermagem', 'Logística'],
  },
  {
    id: 'fld_tec_escola',
    label: 'Escola de origem',
    type: 'text',
    required: true,
    validation: { minLength: 3 },
  },
  {
    id: 'fld_tec_cota',
    label: 'Deseja concorrer por ação afirmativa?',
    type: 'radio',
    required: true,
    options: ['Sim', 'Não'],
  },
)

const graduacaoFieldsV1 = fields(
  nome('fld_ps_nome'),
  email('fld_ps_email'),
  cpf('fld_ps_cpf'),
  {
    id: 'fld_ps_endereco',
    label: 'Endereço',
    type: 'text',
  },
)

const graduacaoFieldsV2 = fields(
  nome('fld_ps_nome'),
  email('fld_ps_email'),
  cpf('fld_ps_cpf'),
  {
    id: 'fld_ps_curso',
    label: 'Curso de interesse',
    type: 'select',
    required: true,
    options: ['Administração', 'Ciência da Computação', 'Design', 'Pedagogia'],
  },
  {
    id: 'fld_ps_endereco',
    label: 'Endereço',
    type: 'text',
  },
)

const feiraVisitanteFields = fields(
  nome('fld_feira_nome'),
  email('fld_feira_email'),
  {
    id: 'fld_feira_momento',
    label: 'Momento profissional',
    type: 'radio',
    required: true,
    options: ['Estudante', 'Procurando o primeiro emprego', 'Em transição de carreira', 'Empregado'],
  },
  {
    id: 'fld_feira_area',
    label: 'Área que deseja conhecer',
    type: 'select',
    options: ['Tecnologia', 'Finanças', 'Saúde', 'Comunicação', 'Educação'],
  },
  {
    id: 'fld_feira_curriculo',
    label: 'Quero orientação para montar meu currículo',
    type: 'checkbox',
  },
)

const feiraEmpresaFields = fields(
  {
    id: 'fld_emp_empresa',
    label: 'Nome da empresa',
    type: 'text',
    required: true,
    validation: { minLength: 2, maxLength: 100 },
  },
  {
    id: 'fld_emp_responsavel',
    label: 'Pessoa responsável',
    type: 'text',
    required: true,
  },
  email('fld_emp_email'),
  telefone('fld_emp_telefone', true),
  {
    id: 'fld_emp_vagas',
    label: 'Quantidade de vagas abertas',
    type: 'number',
    required: true,
  },
  {
    id: 'fld_emp_apresentacao',
    label: 'Apresentação da empresa',
    type: 'textarea',
    required: true,
    validation: { minLength: 20, maxLength: 500 },
  },
)

const feiraMentoriaFields = fields(
  nome('fld_fm_nome'),
  email('fld_fm_email'),
  {
    id: 'fld_fm_tema',
    label: 'Tema da conversa',
    type: 'select',
    required: true,
    options: ['Entrevista de emprego', 'LinkedIn', 'Mudança de carreira', 'Empreendedorismo'],
  },
  {
    id: 'fld_fm_horario',
    label: 'Horário preferido',
    type: 'radio',
    options: ['09h', '11h', '14h', '16h'],
  },
)

const congressoOuvinteFields = fields(
  nome('fld_cong_nome'),
  email('fld_cong_email'),
  {
    id: 'fld_cong_instituicao',
    label: 'Instituição',
    type: 'text',
    required: true,
  },
  {
    id: 'fld_cong_perfil',
    label: 'Perfil',
    type: 'radio',
    required: true,
    options: ['Estudante', 'Docente', 'Gestor escolar', 'Pesquisador'],
  },
  {
    id: 'fld_cong_certificado',
    label: 'Desejo receber certificado de participação',
    type: 'checkbox',
  },
)

const congressoTrabalhoFields = fields(
  nome('fld_trab_nome'),
  email('fld_trab_email'),
  {
    id: 'fld_trab_titulo',
    label: 'Título do trabalho',
    type: 'text',
    required: true,
    validation: { minLength: 10, maxLength: 150 },
  },
  {
    id: 'fld_trab_eixo',
    label: 'Eixo temático',
    type: 'select',
    required: true,
    options: ['Educação inclusiva', 'Tecnologias educacionais', 'Formação docente', 'Avaliação'],
  },
  {
    id: 'fld_trab_resumo',
    label: 'Resumo do trabalho',
    type: 'textarea',
    required: true,
    validation: { minLength: 50, maxLength: 1500 },
  },
  {
    id: 'fld_trab_autores',
    label: 'Número de autores',
    type: 'number',
    required: true,
  },
)

const congressoOficinaFields = fields(
  nome('fld_cof_nome'),
  email('fld_cof_email'),
  {
    id: 'fld_cof_oficina',
    label: 'Oficina escolhida',
    type: 'radio',
    required: true,
    options: ['Sala de aula invertida', 'Avaliação formativa', 'Jogos na aprendizagem'],
  },
  ...acessibilidadeFields.filter(field => field.id === 'fld_ac_necessidade' || field.id === 'fld_ac_detalhes'),
)

const mostraPublicoFields = fields(
  nome('fld_mos_nome'),
  email('fld_mos_email'),
  {
    id: 'fld_mos_sessao',
    label: 'Sessão',
    type: 'select',
    required: true,
    options: ['Abertura — sexta, 19h', 'Mostra de curtas — sábado, 16h', 'Encerramento — domingo, 18h'],
  },
  {
    id: 'fld_mos_ingressos',
    label: 'Quantidade de ingressos',
    type: 'number',
    required: true,
  },
)

const mostraArtistaFields = fields(
  {
    id: 'fld_art_nome',
    label: 'Nome artístico',
    type: 'text',
    required: true,
  },
  email('fld_art_email'),
  telefone('fld_art_telefone', true),
  {
    id: 'fld_art_linguagem',
    label: 'Linguagem artística',
    type: 'radio',
    required: true,
    options: ['Música', 'Teatro', 'Dança', 'Artes visuais', 'Audiovisual'],
  },
  {
    id: 'fld_art_proposta',
    label: 'Proposta de apresentação',
    type: 'textarea',
    required: true,
    validation: { minLength: 30, maxLength: 800 },
  },
  {
    id: 'fld_art_duracao',
    label: 'Duração em minutos',
    type: 'number',
    required: true,
  },
)

const extensaoFields = fields(
  ...pesquisaInteresseFields,
  cpf('fld_ext_cpf', false),
)

const mentoriaMentorFields = fields(
  nome('fld_men_nome'),
  email('fld_men_email'),
  telefone('fld_men_telefone', true),
  cpf('fld_men_cpf'),
  {
    id: 'fld_men_formacao',
    label: 'Formação',
    type: 'text',
    required: true,
  },
  {
    id: 'fld_men_area',
    label: 'Área em que pode orientar',
    type: 'select',
    required: true,
    options: ['Tecnologia', 'Gestão', 'Educação', 'Saúde', 'Comunicação'],
  },
  {
    id: 'fld_men_anos',
    label: 'Anos de experiência profissional',
    type: 'number',
    required: true,
  },
  {
    id: 'fld_men_disponibilidade',
    label: 'Disponibilidade',
    type: 'radio',
    required: true,
    options: ['Manhã', 'Tarde', 'Noite', 'Fins de semana'],
  },
  {
    id: 'fld_men_trajetoria',
    label: 'Conte sua trajetória profissional',
    type: 'textarea',
    required: true,
    validation: { minLength: 40, maxLength: 1000 },
  },
  {
    id: 'fld_men_online',
    label: 'Aceito realizar encontros online',
    type: 'checkbox',
    required: true,
  },
)

const mentoriaMentoradosFields = fields(
  nome('fld_mdo_nome'),
  email('fld_mdo_email'),
  {
    id: 'fld_mdo_matricula',
    label: 'Matrícula',
    type: 'text',
    required: true,
    placeholder: '8 dígitos',
    validation: {
      regexPattern: '^\\d{8}$',
      regexErrorMessage: 'A matrícula deve ter 8 dígitos',
    },
  },
  {
    id: 'fld_mdo_curso',
    label: 'Curso',
    type: 'select',
    required: true,
    options: ['Administração', 'Ciência da Computação', 'Design', 'Pedagogia', 'Enfermagem'],
  },
  {
    id: 'fld_mdo_periodo',
    label: 'Período atual',
    type: 'number',
    required: true,
  },
  {
    id: 'fld_mdo_objetivo',
    label: 'Objetivo com a mentoria',
    type: 'radio',
    required: true,
    options: ['Estágio', 'Primeiro emprego', 'Projeto acadêmico', 'Empreender'],
  },
  {
    id: 'fld_mdo_desafio',
    label: 'Qual desafio você quer enfrentar com um mentor?',
    type: 'textarea',
    required: true,
    validation: { minLength: 20, maxLength: 600 },
  },
)

const mentoriaEncontroFields = fields(
  nome('fld_enc_nome'),
  email('fld_enc_email'),
  {
    id: 'fld_enc_papel',
    label: 'Você participa como',
    type: 'radio',
    required: true,
    options: ['Mentor', 'Mentorado', 'Convidado'],
  },
  {
    id: 'fld_enc_duvida',
    label: 'Dúvida para a roda de conversa',
    type: 'textarea',
  },
  {
    id: 'fld_enc_lembrete',
    label: 'Quero receber lembrete por e-mail',
    type: 'checkbox',
  },
)

const sustentabilidadeFields = fields(
  ...eventoRapidoFields,
  {
    id: 'fld_sus_tema',
    label: 'Tema de maior interesse',
    type: 'radio',
    options: ['Energia', 'Resíduos', 'Cidades', 'Consumo consciente'],
  },
  {
    id: 'fld_sus_proposta',
    label: 'Sugestão de tema para as próximas palestras',
    type: 'textarea',
    validation: { maxLength: 250 },
  },
)

const academicaPalestraFields = fields(
  nome('fld_sa_nome'),
  email('fld_sa_email'),
  {
    id: 'fld_sa_curso',
    label: 'Curso',
    type: 'select',
    options: ['Administração', 'Ciência da Computação', 'Design', 'Pedagogia', 'Enfermagem'],
  },
  {
    id: 'fld_sa_dia',
    label: 'Dia de participação',
    type: 'radio',
    required: true,
    options: ['Segunda-feira', 'Terça-feira', 'Quarta-feira'],
  },
)

const academicaPalestraFieldsV1 = fields(
  nome('fld_sa_nome'),
  email('fld_sa_email'),
  {
    id: 'fld_sa_cracha',
    label: 'Nome para o crachá',
    type: 'text',
  },
)

const academicaPalestraFieldsV2 = fields(
  nome('fld_sa_nome'),
  email('fld_sa_email'),
  {
    id: 'fld_sa_curso',
    label: 'Curso',
    type: 'select',
    options: ['Administração', 'Ciência da Computação', 'Design'],
  },
  {
    id: 'fld_sa_cracha',
    label: 'Nome para o crachá',
    type: 'text',
  },
)

const academicaMinicursoFields = fields(
  nome('fld_mini_nome'),
  email('fld_mini_email'),
  {
    id: 'fld_mini_tema',
    label: 'Minicurso',
    type: 'select',
    required: true,
    options: ['Escrita acadêmica', 'Metodologia científica', 'Apresentação de trabalhos'],
  },
  {
    id: 'fld_mini_periodo',
    label: 'Período do curso',
    type: 'number',
  },
  {
    id: 'fld_mini_material',
    label: 'Quero receber o material por e-mail',
    type: 'checkbox',
  },
)

const feriasInglesFields = fields(
  nome('fld_ing_nome'),
  email('fld_ing_email'),
  telefone('fld_ing_telefone'),
  {
    id: 'fld_ing_nivel',
    label: 'Nível de inglês',
    type: 'radio',
    required: true,
    options: ['Básico', 'Intermediário', 'Avançado'],
  },
  {
    id: 'fld_ing_idade',
    label: 'Idade',
    type: 'number',
    required: true,
  },
)

const feriasRoboticaFields = fields(
  {
    id: 'fld_rob_responsavel',
    label: 'Nome do responsável',
    type: 'text',
    required: true,
  },
  {
    id: 'fld_rob_aluno',
    label: 'Nome do aluno',
    type: 'text',
    required: true,
  },
  email('fld_rob_email'),
  telefone('fld_rob_telefone', true),
  {
    id: 'fld_rob_idade',
    label: 'Idade do aluno',
    type: 'number',
    required: true,
  },
  {
    id: 'fld_rob_turma',
    label: 'Turma',
    type: 'select',
    required: true,
    options: ['8 a 10 anos', '11 a 13 anos', '14 a 16 anos'],
  },
  {
    id: 'fld_rob_observacao',
    label: 'Observações',
    type: 'textarea',
    validation: { maxLength: 300 },
  },
)

const egressosFields = fields(
  nome('fld_egr_nome'),
  email('fld_egr_email'),
  {
    id: 'fld_egr_ano',
    label: 'Ano de conclusão',
    type: 'number',
    required: true,
  },
  {
    id: 'fld_egr_curso',
    label: 'Curso concluído',
    type: 'select',
    options: ['Administração', 'Ciência da Computação', 'Design', 'Pedagogia', 'Enfermagem'],
  },
  {
    id: 'fld_egr_depoimento',
    label: 'Quer compartilhar um depoimento?',
    type: 'textarea',
  },
)

export const portfolioPages: PageSeed[] = [
  {
    title: 'Semana da Tecnologia',
    slug: 'semana-da-tecnologia',
    description: 'Uma semana de oficinas e palestras gratuitas sobre tecnologia, aberta a estudantes e à comunidade.\nEscolha uma atividade e faça sua inscrição.',
    status: 'PUBLISHED',
    themeConfig: theme('#1D4ED8', '#3B82F6', '#EFF6FF', '#172554'),
    totalViews: 120,
    offers: [
      {
        key: 'vue',
        title: 'Oficina de Vue e Nuxt',
        summary: 'Oficina prática para criar interfaces com Vue e Nuxt, do primeiro componente à publicação.',
        locationOrFormat: 'Presencial · Laboratório de Informática',
        maxSlots: 30,
        formFieldsSchema: oficinaVueFields,
        submissionCount: 12,
        historicalSubmissions: { 1: 3, 2: 4 },
      },
      {
        key: 'ia',
        title: 'Palestra de Inteligência Artificial',
        summary: 'Aplicações de inteligência artificial no estudo, no trabalho e no dia a dia.',
        locationOrFormat: 'Online',
        maxSlots: null,
        formFieldsSchema: iaFields,
        submissionCount: 9,
      },
      {
        key: 'dados',
        title: 'Introdução à Análise de Dados',
        summary: 'Primeiros passos para ler planilhas, montar gráficos e interpretar indicadores.',
        locationOrFormat: 'Híbrido',
        maxSlots: 25,
        formFieldsSchema: dadosFields,
        submissionCount: 6,
      },
    ],
    versions: [
      {
        versionNumber: 1,
        publishedDaysAgo: 40,
        title: 'Semana da Tecnologia — Pré-inscrição',
        description: 'Pré-inscrição para as atividades da Semana da Tecnologia.',
        offers: [
          { key: 'vue', title: 'Oficina de Desenvolvimento Web', formFieldsSchema: oficinaVueFieldsV1 },
          { key: 'ia' },
        ],
      },
      {
        versionNumber: 2,
        publishedDaysAgo: 24,
        offers: [
          { key: 'vue', formFieldsSchema: oficinaVueFieldsV2 },
          { key: 'ia' },
        ],
      },
      {
        versionNumber: 3,
        publishedDaysAgo: 10,
        offers: [{ key: 'vue' }, { key: 'ia' }, { key: 'dados' }],
      },
    ],
  },
  {
    title: 'Cursos Profissionalizantes 2026',
    slug: 'cursos-profissionalizantes-2026',
    description: 'Cursos gratuitos de qualificação profissional para quem quer entrar no mercado de trabalho ou mudar de área.\nAs vagas são limitadas.',
    status: 'PUBLISHED',
    themeConfig: theme('#B45309', '#D97706', '#FFFBEB', '#451A03'),
    totalViews: 400,
    offers: [
      {
        key: 'excel',
        title: 'Excel Avançado',
        summary: 'Fórmulas, tabelas dinâmicas e gráficos para organizar informações no trabalho.',
        locationOrFormat: 'Presencial · Campus Centro',
        maxSlots: 20,
        formFieldsSchema: excelFields,
        submissionCount: 14,
      },
      {
        key: 'programacao',
        title: 'Introdução à Programação',
        summary: 'Primeiros passos em lógica de programação, com exercícios práticos.',
        locationOrFormat: 'Online',
        maxSlots: 8,
        formFieldsSchema: programacaoFields,
        submissionCount: 8,
      },
      {
        key: 'marketing',
        title: 'Marketing Digital para Pequenos Negócios',
        summary: 'Como divulgar produtos e serviços nas redes sociais com pouco orçamento.',
        locationOrFormat: 'Híbrido',
        maxSlots: 35,
        formFieldsSchema: marketingFields,
        submissionCount: 11,
      },
    ],
  },
  {
    title: 'Processo Seletivo 2026',
    slug: 'processo-seletivo-2026',
    description: 'Inscrições abertas para os cursos de graduação e técnicos da UniForma.\nConfira as opções e preencha a ficha do curso desejado.',
    status: 'PUBLISHED',
    themeConfig: theme('#7C3AED', '#A78BFA', '#F5F3FF', '#2E1065'),
    totalViews: 860,
    offers: [
      {
        key: 'graduacao',
        title: 'Graduação — Vestibular',
        summary: 'Inscrição para os cursos de graduação com ingresso no primeiro semestre de 2026.',
        locationOrFormat: 'Prova presencial · Campus Centro',
        maxSlots: 200,
        formFieldsSchema: graduacaoFields,
        submissionCount: 18,
        historicalSubmissions: { 1: 5, 2: 6 },
      },
      {
        key: 'tecnico',
        title: 'Cursos Técnicos',
        summary: 'Formação técnica integrada ao ensino médio e cursos subsequentes.',
        locationOrFormat: 'Presencial · Campus Norte',
        maxSlots: 80,
        formFieldsSchema: tecnicoFields,
        submissionCount: 13,
      },
      {
        key: 'bolsa',
        title: 'Bolsa de Estudos por Desempenho',
        summary: 'Solicitação de bolsa para candidatos com bom histórico escolar.',
        locationOrFormat: null,
        maxSlots: 15,
        formFieldsSchema: fields(
          nome('fld_bolsa_nome'),
          email('fld_bolsa_email'),
          cpf('fld_bolsa_cpf'),
          {
            id: 'fld_bolsa_media',
            label: 'Média geral do histórico escolar',
            type: 'number',
            required: true,
          },
          {
            id: 'fld_bolsa_renda',
            label: 'Faixa de renda familiar',
            type: 'select',
            required: true,
            options: ['Até 1 salário mínimo', 'De 1 a 3 salários mínimos', 'De 3 a 5 salários mínimos', 'Acima de 5 salários mínimos'],
          },
          {
            id: 'fld_bolsa_justificativa',
            label: 'Justificativa do pedido',
            type: 'textarea',
            required: true,
            validation: { minLength: 30, maxLength: 800 },
          },
        ),
        submissionCount: 7,
      },
    ],
    versions: [
      {
        versionNumber: 1,
        publishedDaysAgo: 60,
        description: 'Inscrições do processo seletivo 2026.',
        offers: [{ key: 'graduacao', formFieldsSchema: graduacaoFieldsV1 }],
      },
      {
        versionNumber: 2,
        publishedDaysAgo: 35,
        offers: [
          { key: 'graduacao', formFieldsSchema: graduacaoFieldsV2 },
          { key: 'tecnico' },
        ],
      },
      {
        versionNumber: 3,
        publishedDaysAgo: 12,
        offers: [{ key: 'graduacao' }, { key: 'tecnico' }, { key: 'bolsa' }],
      },
    ],
  },
  {
    title: 'Feira de Carreiras',
    slug: 'feira-de-carreiras',
    description: 'Encontre empresas, converse com profissionais e participe de mentorias rápidas sobre carreira.',
    status: 'PUBLISHED',
    themeConfig: theme('#0F766E', '#14B8A6', '#F0FDFA', '#134E4A'),
    totalViews: 95,
    offers: [
      {
        key: 'visitante',
        title: 'Visita à Feira',
        summary: 'Entrada gratuita para estudantes e profissionais conhecerem as empresas participantes.',
        locationOrFormat: 'Presencial · Ginásio da UniForma',
        maxSlots: null,
        formFieldsSchema: feiraVisitanteFields,
        submissionCount: 16,
      },
      {
        key: 'empresa',
        title: 'Estande para Empresas',
        summary: 'Espaço para empresas apresentarem oportunidades de estágio e emprego.',
        locationOrFormat: 'Presencial · Ginásio da UniForma',
        maxSlots: 12,
        formFieldsSchema: feiraEmpresaFields,
        submissionCount: 5,
      },
      {
        key: 'mentoria',
        title: 'Mentoria de Carreira em 20 Minutos',
        summary: 'Conversa individual com um profissional convidado.',
        locationOrFormat: 'Online',
        maxSlots: 10,
        formFieldsSchema: feiraMentoriaFields,
        submissionCount: 10,
      },
    ],
  },
  {
    title: 'Congresso de Educação',
    slug: 'congresso-de-educacao',
    description: 'Pesquisadores, professores e estudantes discutem práticas de ensino, inclusão e tecnologia na educação.\nParticipe como ouvinte ou apresente seu trabalho.',
    status: 'PUBLISHED',
    themeConfig: theme('#BE123C', '#FB7185', '#FFF1F2', '#4C0519'),
    totalViews: 310,
    offers: [
      {
        key: 'ouvinte',
        title: 'Participação como Ouvinte',
        summary: 'Acesso às palestras, mesas-redondas e sessões de apresentação.',
        locationOrFormat: 'Híbrido',
        maxSlots: null,
        formFieldsSchema: congressoOuvinteFields,
        submissionCount: 15,
      },
      {
        key: 'trabalho',
        title: 'Submissão de Trabalho',
        summary: 'Envio de resumos para apresentação oral ou em pôster.',
        locationOrFormat: 'Presencial · Auditório',
        maxSlots: 40,
        formFieldsSchema: congressoTrabalhoFields,
        submissionCount: 8,
      },
      {
        key: 'oficina',
        title: 'Oficinas Pedagógicas',
        summary: null,
        locationOrFormat: 'Presencial · Salas 201 a 203',
        maxSlots: 18,
        formFieldsSchema: congressoOficinaFields,
        submissionCount: 6,
      },
    ],
  },
  {
    title: 'Mostra Cultural',
    slug: 'mostra-cultural',
    description: 'Música, teatro, dança e audiovisual produzidos por estudantes e artistas da cidade.\nReserve seu ingresso ou inscreva sua apresentação.',
    status: 'PUBLISHED',
    themeConfig: theme('#C2410C', '#FB923C', '#FFF7ED', '#431407'),
    totalViews: 520,
    offers: [
      {
        key: 'publico',
        title: 'Ingresso para o Público',
        summary: 'Entrada gratuita, mediante reserva antecipada.',
        locationOrFormat: 'Presencial · Teatro da UniForma',
        maxSlots: 120,
        formFieldsSchema: mostraPublicoFields,
        submissionCount: 9,
      },
      {
        key: 'artista',
        title: 'Inscrição de Artistas',
        summary: 'Envie sua proposta para compor a programação da mostra.',
        locationOrFormat: 'Presencial · Teatro da UniForma',
        maxSlots: 16,
        formFieldsSchema: mostraArtistaFields,
        submissionCount: 4,
      },
    ],
  },
  {
    title: 'Jornada de Extensão',
    slug: 'jornada-de-extensao',
    description: 'Projetos de extensão que aproximam a UniForma da comunidade.\nAs inscrições para as atividades serão divulgadas em breve.',
    status: 'PUBLISHED',
    themeConfig: theme('#15803D', '#4ADE80', '#F0FDF4', '#14532D'),
    totalViews: 74,
    offers: [
      {
        key: 'comunidade',
        title: 'Atividades para a Comunidade',
        summary: 'Oficinas abertas de saúde, cidadania e inclusão digital.',
        locationOrFormat: 'Presencial · Bairros parceiros',
        maxSlots: 60,
        formFieldsSchema: extensaoFields,
        submissionCount: 0,
      },
      {
        key: 'voluntario',
        title: 'Voluntariado nos Projetos',
        summary: 'Participe como voluntário nas ações de extensão.',
        locationOrFormat: 'Híbrido',
        maxSlots: 25,
        formFieldsSchema: pesquisaInteresseFields,
        submissionCount: 0,
      },
    ],
  },
  {
    title: 'Bolsa de Monitoria',
    slug: 'bolsa-de-monitoria',
    description: 'Programa de monitoria para estudantes que desejam apoiar colegas nas disciplinas.\nO edital com as ofertas será publicado em breve.',
    status: 'PUBLISHED',
    themeConfig: theme('#0369A1', '#38BDF8', '#F0F9FF', '#0C4A6E'),
    totalViews: 18,
    offers: [],
  },
  {
    title: 'Encontro de Egressos',
    slug: 'encontro-de-egressos',
    description: 'Reencontro de ex-alunos da UniForma para trocar experiências e conhecer novidades dos cursos.',
    status: 'PUBLISHED',
    themeConfig: theme('#4338CA', '#818CF8', '#EEF2FF', '#1E1B4B'),
    totalViews: 0,
    offers: [
      {
        key: 'encontro',
        title: 'Confirmação de Presença',
        summary: 'Confirme sua participação no encontro e conte onde você está hoje.',
        locationOrFormat: 'Presencial · Auditório',
        maxSlots: 150,
        formFieldsSchema: egressosFields,
        submissionCount: 0,
      },
    ],
  },
  {
    title: 'Programa de Mentoria',
    slug: 'programa-de-mentoria',
    description: 'Conecta estudantes a profissionais experientes para orientar escolhas de carreira e projetos.\nEsta página ainda está em preparação.',
    status: 'DRAFT',
    themeConfig: theme('#6D28D9', '#C4B5FD', '#FAF5FF', '#2E1065'),
    totalViews: 0,
    offers: [
      {
        key: 'mentor',
        title: 'Quero ser Mentor',
        summary: 'Cadastro de profissionais que desejam acompanhar estudantes durante um semestre.',
        locationOrFormat: 'Híbrido',
        maxSlots: 30,
        formFieldsSchema: mentoriaMentorFields,
        submissionCount: 0,
      },
      {
        key: 'mentorado',
        title: 'Quero ser Mentorado',
        summary: 'Inscrição de estudantes interessados em receber orientação.',
        locationOrFormat: 'Híbrido',
        maxSlots: 60,
        formFieldsSchema: mentoriaMentoradosFields,
        submissionCount: 0,
      },
      {
        key: 'encontro',
        title: 'Encontro de Abertura',
        summary: 'Apresentação do programa e formação das duplas de mentoria.',
        locationOrFormat: 'Presencial · Auditório',
        maxSlots: null,
        formFieldsSchema: mentoriaEncontroFields,
        submissionCount: 0,
      },
      {
        key: 'acessibilidade',
        title: 'Solicitação de Apoio de Acessibilidade',
        summary: 'Informe os recursos necessários para participar dos encontros.',
        locationOrFormat: null,
        maxSlots: null,
        formFieldsSchema: acessibilidadeFields,
        submissionCount: 0,
      },
    ],
  },
  {
    title: 'Oficina de Fotografia',
    slug: 'oficina-de-fotografia',
    description: 'Oficina introdutória de fotografia com celular e câmera.\nAs ofertas serão cadastradas depois da definição das turmas.',
    status: 'DRAFT',
    themeConfig: theme('#3F3F46', '#A1A1AA', '#FAFAFA', '#18181B'),
    totalViews: 0,
    offers: [],
  },
  {
    title: 'Ciclo de Palestras de Sustentabilidade',
    slug: 'ciclo-de-palestras-de-sustentabilidade',
    description: 'Série de palestras sobre energia, resíduos, cidades e consumo consciente.',
    status: 'DRAFT',
    themeConfig: theme('#4D7C0F', '#84CC16', '#F7FEE7', '#1A2E05'),
    totalViews: 0,
    offers: [
      {
        key: 'palestras',
        title: 'Inscrição no Ciclo de Palestras',
        summary: 'Acompanhe os quatro encontros do ciclo.',
        locationOrFormat: 'Online',
        maxSlots: 100,
        formFieldsSchema: sustentabilidadeFields,
        submissionCount: 0,
      },
      {
        key: 'visita',
        title: 'Visita Técnica à Usina de Reciclagem',
        summary: 'Visita guiada para conhecer o processo de triagem de resíduos.',
        locationOrFormat: 'Presencial · Usina de Reciclagem',
        maxSlots: 20,
        formFieldsSchema: eventoRapidoFields,
        submissionCount: 0,
      },
    ],
  },
  {
    title: 'Semana Acadêmica 2025',
    slug: 'semana-academica-2025',
    description: 'Edição de 2025 da Semana Acadêmica, com palestras e minicursos para os estudantes de todos os cursos.\nAs inscrições desta edição foram encerradas.',
    status: 'UNPUBLISHED',
    themeConfig: theme('#9F1239', '#E11D48', '#FFF1F2', '#4C0519'),
    totalViews: 640,
    offers: [
      {
        key: 'palestras',
        title: 'Palestras da Semana Acadêmica',
        summary: 'Palestras com professores e convidados sobre pesquisa e mercado de trabalho.',
        locationOrFormat: 'Presencial · Auditório',
        maxSlots: 150,
        formFieldsSchema: academicaPalestraFields,
        submissionCount: 14,
        historicalSubmissions: { 1: 6, 2: 5 },
      },
      {
        key: 'minicurso',
        title: 'Minicursos',
        summary: 'Minicursos de escrita acadêmica, metodologia científica e apresentação de trabalhos.',
        locationOrFormat: 'Presencial · Salas de aula',
        maxSlots: 30,
        formFieldsSchema: academicaMinicursoFields,
        submissionCount: 22,
      },
    ],
    versions: [
      {
        versionNumber: 1,
        publishedDaysAgo: 320,
        offers: [{ key: 'palestras', formFieldsSchema: academicaPalestraFieldsV1 }],
      },
      {
        versionNumber: 2,
        publishedDaysAgo: 300,
        offers: [
          { key: 'palestras', formFieldsSchema: academicaPalestraFieldsV2 },
          { key: 'minicurso' },
        ],
      },
      {
        versionNumber: 3,
        publishedDaysAgo: 280,
        offers: [{ key: 'palestras' }, { key: 'minicurso' }],
      },
    ],
    submissionsOlderThanDays: 270,
  },
  {
    title: 'Curso de Férias de Inverno',
    slug: 'curso-de-ferias-de-inverno',
    description: 'Cursos de férias realizados em julho, para crianças, adolescentes e adultos.\nAs inscrições desta turma foram encerradas.',
    status: 'UNPUBLISHED',
    themeConfig: theme('#0E7490', '#22D3EE', '#ECFEFF', '#164E63'),
    totalViews: 280,
    offers: [
      {
        key: 'ingles',
        title: 'Inglês para Conversação',
        summary: 'Prática de conversação em inglês durante as férias.',
        locationOrFormat: 'Online',
        maxSlots: 24,
        formFieldsSchema: feriasInglesFields,
        submissionCount: 17,
      },
      {
        key: 'robotica',
        title: 'Robótica para Jovens',
        summary: 'Montagem e programação de robôs para alunos de 8 a 16 anos.',
        locationOrFormat: 'Presencial · Laboratório Maker',
        maxSlots: 15,
        formFieldsSchema: feriasRoboticaFields,
        submissionCount: 15,
      },
    ],
    submissionsOlderThanDays: 150,
  },
]

export const portfolioTemplates: Array<{ name: string, fields: DynamicFormField[] }> = [
  { name: 'Inscrição padrão', fields: inscricaoPadraoFields },
  { name: 'Evento rápido', fields: eventoRapidoFields },
  { name: 'Processo seletivo', fields: processoSeletivoFields },
  { name: 'Pesquisa de interesse', fields: pesquisaInteresseFields },
  { name: 'Cadastro com acessibilidade', fields: acessibilidadeFields },
]

export const LEGACY_DEMO_SLUGS = [
  'dnd-form-fields-demo',
  'dnd-demo-publicada',
  'pagina-teste-descricao',
]
