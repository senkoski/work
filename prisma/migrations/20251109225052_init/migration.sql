-- CreateTable
CREATE TABLE "public"."empresas" (
    "id_empresa" SERIAL NOT NULL,
    "nome_empresa" VARCHAR(255) NOT NULL,
    "cnpj" VARCHAR(18) NOT NULL,
    "email_empresarial" VARCHAR(255),
    "telefone" VARCHAR(20),
    "cep" VARCHAR(9),
    "estado" CHAR(2),
    "cidade" VARCHAR(100),
    "bairro" VARCHAR(100),
    "endereco" VARCHAR(100),
    "numero" VARCHAR(10),
    "complemento" VARCHAR(100),
    "referencia" VARCHAR(255),
    "status_ativo" BOOLEAN NOT NULL DEFAULT true,
    "data_criacao" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "data_atualizacao" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "empresas_pkey" PRIMARY KEY ("id_empresa")
);

-- CreateTable
CREATE TABLE "public"."permissoes" (
    "id_permissao" SERIAL NOT NULL,
    "nome_permissao" VARCHAR(50) NOT NULL,
    "descricao" TEXT,
    "nivel_acesso" INTEGER NOT NULL,
    "pode_gerenciar_usuarios" BOOLEAN NOT NULL DEFAULT false,
    "pode_gerenciar_empresas" BOOLEAN NOT NULL DEFAULT false,
    "pode_gerenciar_patrimonio" BOOLEAN NOT NULL DEFAULT false,
    "pode_gerenciar_estoque" BOOLEAN NOT NULL DEFAULT false,
    "pode_gerenciar_fiscal" BOOLEAN NOT NULL DEFAULT false,
    "pode_gerar_relatorios" BOOLEAN NOT NULL DEFAULT false,
    "data_criacao" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "permissoes_pkey" PRIMARY KEY ("id_permissao")
);

-- CreateTable
CREATE TABLE "public"."departamentos" (
    "id_departamento" SERIAL NOT NULL,
    "id_empresa" INTEGER NOT NULL,
    "nome_departamento" VARCHAR(255) NOT NULL,
    "descricao" TEXT,
    "responsavel" VARCHAR(255),
    "telefone" VARCHAR(20),
    "email" VARCHAR(255),
    "status_ativo" BOOLEAN NOT NULL DEFAULT true,
    "data_criacao" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "data_atualizacao" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "departamentos_pkey" PRIMARY KEY ("id_departamento")
);

-- CreateTable
CREATE TABLE "public"."cargos" (
    "id_cargo" SERIAL NOT NULL,
    "id_empresa" INTEGER NOT NULL,
    "id_departamento" INTEGER NOT NULL,
    "nome_cargo" VARCHAR(100) NOT NULL,
    "descricao" TEXT,
    "departamento" VARCHAR(100),
    "nivel_hierarquico" INTEGER,
    "status_ativo" BOOLEAN NOT NULL DEFAULT true,
    "data_criacao" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "cargos_pkey" PRIMARY KEY ("id_cargo")
);

-- CreateTable
CREATE TABLE "public"."usuarios" (
    "id_usuario" SERIAL NOT NULL,
    "id_empresa" INTEGER NOT NULL,
    "id_cargo" INTEGER,
    "id_permissao" INTEGER NOT NULL,
    "nome" VARCHAR(255) NOT NULL,
    "email" VARCHAR(255) NOT NULL,
    "senha_usuario" VARCHAR(255) NOT NULL,
    "telefone" VARCHAR(20),
    "status_ativo" BOOLEAN NOT NULL DEFAULT true,
    "data_criacao" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "data_atualizacao" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "ultimo_login" TIMESTAMP(3),

    CONSTRAINT "usuarios_pkey" PRIMARY KEY ("id_usuario")
);

-- CreateTable
CREATE TABLE "public"."categorias_produtos" (
    "id_categoria" SERIAL NOT NULL,
    "id_empresa" INTEGER NOT NULL,
    "nome_categoria" VARCHAR(255) NOT NULL,
    "descricao" TEXT,
    "tipo_categoria" VARCHAR(50),
    "vida_util_meses" INTEGER,
    "taxa_depreciacao" DECIMAL(5,2),
    "status_ativo" BOOLEAN NOT NULL DEFAULT true,
    "data_criacao" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "categorias_produtos_pkey" PRIMARY KEY ("id_categoria")
);

-- CreateTable
CREATE TABLE "public"."estoque_produtos" (
    "id_produto" SERIAL NOT NULL,
    "id_empresa" INTEGER NOT NULL,
    "id_categoria" INTEGER,
    "codigo" VARCHAR(255) NOT NULL,
    "descricao" VARCHAR(500) NOT NULL,
    "quantidade_estoque" INTEGER NOT NULL DEFAULT 0,
    "estoque_minimo" INTEGER NOT NULL DEFAULT 0,
    "estoque_maximo" INTEGER,
    "valor" DECIMAL(15,2),
    "observacoes" TEXT,
    "status_ativo" BOOLEAN NOT NULL DEFAULT true,
    "data_criacao" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "data_atualizacao" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "estoque_produtos_pkey" PRIMARY KEY ("id_produto")
);

-- CreateTable
CREATE TABLE "public"."movimentacoes_estoque" (
    "id_mov_estoque" SERIAL NOT NULL,
    "id_produto" INTEGER NOT NULL,
    "id_usuario" INTEGER NOT NULL,
    "id_departamento" INTEGER,
    "tipo_mov" VARCHAR(50) NOT NULL,
    "quantidade" INTEGER NOT NULL,
    "data_mov" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "motivo" VARCHAR(500),
    "comprovante" VARCHAR(500),
    "observacoes" TEXT,
    "saldo_anterior" INTEGER,
    "saldo_atual" INTEGER,

    CONSTRAINT "movimentacoes_estoque_pkey" PRIMARY KEY ("id_mov_estoque")
);

-- CreateTable
CREATE TABLE "public"."bens_patrimoniais" (
    "id_bem" SERIAL NOT NULL,
    "id_empresa" INTEGER NOT NULL,
    "id_departamento" INTEGER,
    "id_categoria" INTEGER,
    "descricao" VARCHAR(500) NOT NULL,
    "numero_serie" VARCHAR(255),
    "localizacao_atual" VARCHAR(500),
    "status" VARCHAR(50),
    "observacoes" TEXT,
    "data_criacao" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "data_atualizacao" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "bens_patrimoniais_pkey" PRIMARY KEY ("id_bem")
);

-- CreateTable
CREATE TABLE "public"."movimentacoes_bens" (
    "id_movimentacao" SERIAL NOT NULL,
    "id_bem" INTEGER NOT NULL,
    "id_usuario" INTEGER NOT NULL,
    "tipo_movimentacao" VARCHAR(50) NOT NULL,
    "data_movimentacao" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "observacoes" TEXT,
    "comprovante" VARCHAR(500),
    "status_movimentacao" VARCHAR(50),

    CONSTRAINT "movimentacoes_bens_pkey" PRIMARY KEY ("id_movimentacao")
);

-- CreateTable
CREATE TABLE "public"."depreciacao_bens" (
    "id_depreciacao" SERIAL NOT NULL,
    "id_bem" INTEGER NOT NULL,
    "mes_ano_referencia" DATE NOT NULL,
    "valor_depreciacao_mes" DECIMAL(15,2),
    "valor_acumulado" DECIMAL(15,2),
    "valor_contabil" DECIMAL(15,2),
    "data_calculo" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "depreciacao_bens_pkey" PRIMARY KEY ("id_depreciacao")
);

-- CreateTable
CREATE TABLE "public"."notas_fiscais" (
    "id_nf" SERIAL NOT NULL,
    "id_empresa" INTEGER NOT NULL,
    "numero_nf" VARCHAR(255) NOT NULL,
    "serie" VARCHAR(50),
    "tipo_nf" VARCHAR(50) NOT NULL,
    "valor_total" DECIMAL(15,2),
    "xml" TEXT,
    "observacoes" TEXT,
    "fornecedor_cnpj" VARCHAR(18),
    "fornecedor_nome" VARCHAR(500),
    "data_criacao" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "data_atualizacao" TIMESTAMP(3),

    CONSTRAINT "notas_fiscais_pkey" PRIMARY KEY ("id_nf")
);

-- CreateTable
CREATE TABLE "public"."tickets" (
    "id_ticket" SERIAL NOT NULL,
    "id_empresa" INTEGER NOT NULL,
    "id_usuario_solicitante" INTEGER NOT NULL,
    "id_setor_solicitante" INTEGER,
    "tipo_ticket" VARCHAR(50),
    "titulo" VARCHAR(500) NOT NULL,
    "descricao" TEXT,
    "prioridade" VARCHAR(50),
    "status_ticket" VARCHAR(50) NOT NULL,
    "data_abertura" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "data_limite" DATE,
    "data_conclusao" TIMESTAMP(3),
    "id_usuario_responsavel" INTEGER,
    "observacoes_resolucao" TEXT,

    CONSTRAINT "tickets_pkey" PRIMARY KEY ("id_ticket")
);

-- CreateTable
CREATE TABLE "public"."relatorios" (
    "id_relatorio" SERIAL NOT NULL,
    "id_empresa" INTEGER NOT NULL,
    "id_usuario_gerador" INTEGER NOT NULL,
    "tipo_relatorio" VARCHAR(100) NOT NULL,
    "nome_relatorio" VARCHAR(255) NOT NULL,
    "parametros" JSONB,
    "arquivo_path" VARCHAR(500),
    "data_geracao" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "status_geracao" VARCHAR(50),

    CONSTRAINT "relatorios_pkey" PRIMARY KEY ("id_relatorio")
);

-- CreateTable
CREATE TABLE "public"."logs_auditoria" (
    "id_log" SERIAL NOT NULL,
    "id_empresa" INTEGER NOT NULL,
    "id_usuario" INTEGER,
    "modulo" VARCHAR(100) NOT NULL,
    "acao" VARCHAR(100) NOT NULL,
    "descricao" TEXT,
    "ip_address" VARCHAR(45),
    "user_agent" TEXT,
    "data_hora" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "dados_anteriores" JSONB,
    "dados_novos" JSONB,

    CONSTRAINT "logs_auditoria_pkey" PRIMARY KEY ("id_log")
);

-- CreateIndex
CREATE UNIQUE INDEX "empresas_cnpj_key" ON "public"."empresas"("cnpj");

-- CreateIndex
CREATE UNIQUE INDEX "usuarios_email_key" ON "public"."usuarios"("email");

-- AddForeignKey
ALTER TABLE "public"."departamentos" ADD CONSTRAINT "departamentos_id_empresa_fkey" FOREIGN KEY ("id_empresa") REFERENCES "public"."empresas"("id_empresa") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."cargos" ADD CONSTRAINT "cargos_id_empresa_fkey" FOREIGN KEY ("id_empresa") REFERENCES "public"."empresas"("id_empresa") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."cargos" ADD CONSTRAINT "cargos_id_departamento_fkey" FOREIGN KEY ("id_departamento") REFERENCES "public"."departamentos"("id_departamento") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."usuarios" ADD CONSTRAINT "usuarios_id_empresa_fkey" FOREIGN KEY ("id_empresa") REFERENCES "public"."empresas"("id_empresa") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."usuarios" ADD CONSTRAINT "usuarios_id_cargo_fkey" FOREIGN KEY ("id_cargo") REFERENCES "public"."cargos"("id_cargo") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."usuarios" ADD CONSTRAINT "usuarios_id_permissao_fkey" FOREIGN KEY ("id_permissao") REFERENCES "public"."permissoes"("id_permissao") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."categorias_produtos" ADD CONSTRAINT "categorias_produtos_id_empresa_fkey" FOREIGN KEY ("id_empresa") REFERENCES "public"."empresas"("id_empresa") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."estoque_produtos" ADD CONSTRAINT "estoque_produtos_id_empresa_fkey" FOREIGN KEY ("id_empresa") REFERENCES "public"."empresas"("id_empresa") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."estoque_produtos" ADD CONSTRAINT "estoque_produtos_id_categoria_fkey" FOREIGN KEY ("id_categoria") REFERENCES "public"."categorias_produtos"("id_categoria") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."movimentacoes_estoque" ADD CONSTRAINT "movimentacoes_estoque_id_produto_fkey" FOREIGN KEY ("id_produto") REFERENCES "public"."estoque_produtos"("id_produto") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."movimentacoes_estoque" ADD CONSTRAINT "movimentacoes_estoque_id_usuario_fkey" FOREIGN KEY ("id_usuario") REFERENCES "public"."usuarios"("id_usuario") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."movimentacoes_estoque" ADD CONSTRAINT "movimentacoes_estoque_id_departamento_fkey" FOREIGN KEY ("id_departamento") REFERENCES "public"."departamentos"("id_departamento") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."bens_patrimoniais" ADD CONSTRAINT "bens_patrimoniais_id_empresa_fkey" FOREIGN KEY ("id_empresa") REFERENCES "public"."empresas"("id_empresa") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."bens_patrimoniais" ADD CONSTRAINT "bens_patrimoniais_id_departamento_fkey" FOREIGN KEY ("id_departamento") REFERENCES "public"."departamentos"("id_departamento") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."bens_patrimoniais" ADD CONSTRAINT "bens_patrimoniais_id_categoria_fkey" FOREIGN KEY ("id_categoria") REFERENCES "public"."categorias_produtos"("id_categoria") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."movimentacoes_bens" ADD CONSTRAINT "movimentacoes_bens_id_bem_fkey" FOREIGN KEY ("id_bem") REFERENCES "public"."bens_patrimoniais"("id_bem") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."movimentacoes_bens" ADD CONSTRAINT "movimentacoes_bens_id_usuario_fkey" FOREIGN KEY ("id_usuario") REFERENCES "public"."usuarios"("id_usuario") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."depreciacao_bens" ADD CONSTRAINT "depreciacao_bens_id_bem_fkey" FOREIGN KEY ("id_bem") REFERENCES "public"."bens_patrimoniais"("id_bem") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."notas_fiscais" ADD CONSTRAINT "notas_fiscais_id_empresa_fkey" FOREIGN KEY ("id_empresa") REFERENCES "public"."empresas"("id_empresa") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."tickets" ADD CONSTRAINT "tickets_id_empresa_fkey" FOREIGN KEY ("id_empresa") REFERENCES "public"."empresas"("id_empresa") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."tickets" ADD CONSTRAINT "tickets_id_usuario_solicitante_fkey" FOREIGN KEY ("id_usuario_solicitante") REFERENCES "public"."usuarios"("id_usuario") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."tickets" ADD CONSTRAINT "tickets_id_setor_solicitante_fkey" FOREIGN KEY ("id_setor_solicitante") REFERENCES "public"."departamentos"("id_departamento") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."tickets" ADD CONSTRAINT "tickets_id_usuario_responsavel_fkey" FOREIGN KEY ("id_usuario_responsavel") REFERENCES "public"."usuarios"("id_usuario") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."relatorios" ADD CONSTRAINT "relatorios_id_empresa_fkey" FOREIGN KEY ("id_empresa") REFERENCES "public"."empresas"("id_empresa") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."relatorios" ADD CONSTRAINT "relatorios_id_usuario_gerador_fkey" FOREIGN KEY ("id_usuario_gerador") REFERENCES "public"."usuarios"("id_usuario") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."logs_auditoria" ADD CONSTRAINT "logs_auditoria_id_empresa_fkey" FOREIGN KEY ("id_empresa") REFERENCES "public"."empresas"("id_empresa") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."logs_auditoria" ADD CONSTRAINT "logs_auditoria_id_usuario_fkey" FOREIGN KEY ("id_usuario") REFERENCES "public"."usuarios"("id_usuario") ON DELETE SET NULL ON UPDATE CASCADE;
