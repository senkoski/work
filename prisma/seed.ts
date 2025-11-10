import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('Iniciando seeds...');

  // Criar empresa padrão
  const empresa = await prisma.empresa.upsert({
    where: { cnpj: '12.345.678/0001-90' },
    update: {},
    create: {
      nome_empresa: 'Empresa Padrão',
      cnpj: '12.345.678/0001-90',
      email_empresarial: 'contato@empresapadrao.com',
      telefone: '(11) 1234-5678',
      estado: 'SP',
      cidade: 'São Paulo',
      cep: '01234-567',
      bairro: 'Centro',
      endereco: 'Rua Principal',
      numero: '100',
      status_ativo: true
    }
  });

  // Criar permissões
  const permissoes = await Promise.all([
    prisma.permissao.upsert({
      where: { id_permissao: 1 },
      update: {},
      create: {
        nome_permissao: 'Administrador',
        descricao: 'Acesso total ao sistema',
        nivel_acesso: 1,
        pode_gerenciar_usuarios: true,
        pode_gerenciar_empresas: true,
        pode_gerenciar_patrimonio: true,
        pode_gerenciar_estoque: true,
        pode_gerenciar_fiscal: true,
        pode_gerar_relatorios: true
      }
    }),
    prisma.permissao.upsert({
      where: { id_permissao: 2 },
      update: {},
      create: {
        nome_permissao: 'Gerente',
        descricao: 'Acesso gerencial',
        nivel_acesso: 2,
        pode_gerenciar_patrimonio: true,
        pode_gerenciar_estoque: true,
        pode_gerar_relatorios: true
      }
    }),
    prisma.permissao.upsert({
      where: { id_permissao: 3 },
      update: {},
      create: {
        nome_permissao: 'Usuário',
        descricao: 'Acesso básico',
        nivel_acesso: 3
      }
    })
  ]);

  // Criar departamentos
  const departamentos = await Promise.all([
    prisma.departamento.create({
      data: {
        id_empresa: empresa.id_empresa,
        nome_departamento: 'TI',
        descricao: 'Tecnologia da Informação',
        status_ativo: true
      }
    }),
    prisma.departamento.create({
      data: {
        id_empresa: empresa.id_empresa,
        nome_departamento: 'Estoque',
        descricao: 'Controle de Estoque',
        status_ativo: true
      }
    })
  ]);

  // Criar cargo
  const cargo = await prisma.cargo.create({
    data: {
      id_empresa: empresa.id_empresa,
      id_departamento: departamentos[0].id_departamento,
      nome_cargo: 'Administrador de Sistema',
      descricao: 'Cargo administrativo',
      status_ativo: true
    }
  });

  // Criar usuário admin
  const senhaHash = await bcrypt.hash('admin123', 10);

  await prisma.usuario.upsert({
    where: { email: 'admin@workbox.com' },
    update: {},
    create: {
      id_empresa: empresa.id_empresa,
      id_cargo: cargo.id_cargo,
      id_permissao: permissoes[0].id_permissao,
      nome: 'Administrador',
      email: 'admin@workbox.com',
      senha_usuario: senhaHash,
      telefone: '(11) 98765-4321',
      status_ativo: true
    }
  });

  // Criar categorias
  await Promise.all([
    prisma.categoriaProduto.create({
      data: {
        id_empresa: empresa.id_empresa,
        nome_categoria: 'Eletrônicos',
        descricao: 'Equipamentos eletrônicos',
        tipo_categoria: 'Patrimonio',
        status_ativo: true
      }
    }),
    prisma.categoriaProduto.create({
      data: {
        id_empresa: empresa.id_empresa,
        nome_categoria: 'Escritório',
        descricao: 'Material de escritório',
        tipo_categoria: 'Estoque',
        status_ativo: true
      }
    }),
    prisma.categoriaProduto.create({
      data: {
        id_empresa: empresa.id_empresa,
        nome_categoria: 'Consumíveis',
        descricao: 'Itens de consumo',
        tipo_categoria: 'Consumo',
        status_ativo: true
      }
    })
  ]);

  console.log('Seeds concluídos!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });