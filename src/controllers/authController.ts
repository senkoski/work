import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { AuthRequest } from '../middlewares/auth';

const prisma = new PrismaClient();

export const authController = {
  // POST /api/auth/login
  async login(req: Request, res: Response) {
    const { email, senha } = req.body;

    if (!email || !senha) {
      return res.status(400).json({
        success: false,
        error: 'Email e senha são obrigatórios'
      });
    }

    const usuario = await prisma.usuario.findUnique({
      where: { email },
      include: {
        empresa: true,
        permissao: true,
        cargo: true
      }
    });

    if (!usuario || !usuario.status_ativo) {
      return res.status(401).json({
        success: false,
        error: 'Credenciais inválidas'
      });
    }

    const senhaValida = await bcrypt.compare(senha, usuario.senha_usuario);

    if (!senhaValida) {
      return res.status(401).json({
        success: false,
        error: 'Credenciais inválidas'
      });
    }

    // Atualizar último login
    await prisma.usuario.update({
      where: { id_usuario: usuario.id_usuario },
      data: { ultimo_login: new Date() }
    });

    // Gerar tokens
    const token = jwt.sign(
      {
        id_usuario: usuario.id_usuario,
        id_empresa: usuario.id_empresa,
        id_permissao: usuario.id_permissao,
        email: usuario.email
      },
      process.env.JWT_SECRET!,
      { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
    );

    const refreshToken = jwt.sign(
      { id_usuario: usuario.id_usuario },
      process.env.REFRESH_TOKEN_SECRET!,
      { expiresIn: process.env.REFRESH_TOKEN_EXPIRES_IN || '7d' }
    );

    // Log de auditoria
    await prisma.logAuditoria.create({
      data: {
        id_empresa: usuario.id_empresa,
        id_usuario: usuario.id_usuario,
        modulo: 'Autenticação',
        acao: 'Login',
        descricao: `Usuário ${usuario.nome} realizou login`,
        ip_endereco: req.ip,
        user_agent: req.get('user-agent')
      }
    });

    return res.json({
      success: true,
      data: {
        token,
        refreshToken,
        user: {
          id_usuario: usuario.id_usuario,
          nome: usuario.nome,
          email: usuario.email,
          telefone: usuario.telefone,
          id_empresa: usuario.id_empresa,
          empresa: {
            id_empresa: usuario.empresa.id_empresa,
            nome_empresa: usuario.empresa.nome_empresa
          },
          permissao: {
            id_permissao: usuario.permissao.id_permissao,
            nome_permissao: usuario.permissao.nome_permissao,
            nivel_acesso: usuario.permissao.nivel_acesso
          },
          cargo: usuario.cargo ? {
            id_cargo: usuario.cargo.id_cargo,
            nome_cargo: usuario.cargo.nome_cargo
          } : null
        }
      }
    });
  },

  // POST /api/auth/register
  async register(req: Request, res: Response) {
    const { nome, email, senha, telefone, id_empresa, id_permissao, id_cargo } = req.body;

    if (!nome || !email || !senha || !id_empresa || !id_permissao) {
      return res.status(400).json({
        success: false,
        error: 'Campos obrigatórios: nome, email, senha, id_empresa, id_permissao'
      });
    }

    // Verificar se email já existe
    const usuarioExistente = await prisma.usuario.findUnique({
      where: { email }
    });

    if (usuarioExistente) {
      return res.status(409).json({
        success: false,
        error: 'Este email já está cadastrado'
      });
    }

    // Criptografar senha
    const senhaHash = await bcrypt.hash(senha, 10);

    // Criar usuário
    const usuario = await prisma.usuario.create({
      data: {
        nome,
        email,
        senha_usuario: senhaHash,
        telefone,
        id_empresa,
        id_permissao,
        id_cargo,
        status_ativo: true
      },
      include: {
        empresa: true,
        permissao: true,
        cargo: true
      }
    });

    // Log de auditoria
    await prisma.logAuditoria.create({
      data: {
        id_empresa: usuario.id_empresa,
        id_usuario: usuario.id_usuario,
        modulo: 'Usuários',
        acao: 'Criação',
        descricao: `Novo usuário criado: ${usuario.nome}`,
        ip_address: req.ip,
        user_agent: req.get('user-agent'),
        dados_novos: { nome, email, id_permissao, id_cargo }
      }
    });

    const { senha_usuario, ...usuarioSemSenha } = usuario;

    return res.status(201).json({
      success: true,
      data: usuarioSemSenha,
      message: 'Usuário criado com sucesso'
    });
  },

  // GET /api/auth/me
  async me(req: AuthRequest, res: Response) {
    const usuario = await prisma.usuario.findUnique({
      where: { id_usuario: req.user!.id_usuario },
      include: {
        empresa: true,
        permissao: true,
        cargo: {
          include: {
            departamentoRel: true
          }
        }
      }
    });

    if (!usuario) {
      return res.status(404).json({
        success: false,
        error: 'Usuário não encontrado'
      });
    }

    const { senha_usuario, ...usuarioSemSenha } = usuario;

    return res.json({
      success: true,
      data: usuarioSemSenha
    });
  },

  // PUT /api/auth/change-password
  async changePassword(req: AuthRequest, res: Response) {
    const { senha_atual, senha_nova } = req.body;

    if (!senha_atual || !senha_nova) {
      return res.status(400).json({
        success: false,
        error: 'Senha atual e nova senha são obrigatórias'
      });
    }

    if (senha_nova.length < 6) {
      return res.status(400).json({
        success: false,
        error: 'A nova senha deve ter no mínimo 6 caracteres'
      });
    }

    const usuario = await prisma.usuario.findUnique({
      where: { id_usuario: req.user!.id_usuario }
    });

    if (!usuario) {
      return res.status(404).json({
        success: false,
        error: 'Usuário não encontrado'
      });
    }

    const senhaValida = await bcrypt.compare(senha_atual, usuario.senha_usuario);

    if (!senhaValida) {
      return res.status(401).json({
        success: false,
        error: 'Senha atual incorreta'
      });
    }

    const novaSenhaHash = await bcrypt.hash(senha_nova, 10);

    await prisma.usuario.update({
      where: { id_usuario: req.user!.id_usuario },
      data: { senha_usuario: novaSenhaHash }
    });

    // Log de auditoria
    await prisma.logAuditoria.create({
      data: {
        id_empresa: req.user!.id_empresa,
        id_usuario: req.user!.id_usuario,
        modulo: 'Autenticação',
        acao: 'Alteração de Senha',
        descricao: 'Usuário alterou sua senha',
        ip_address: req.ip,
        user_agent: req.get('user-agent')
      }
    });

    return res.json({
      success: true,
      message: 'Senha alterada com sucesso'
    });
  },

  // POST /api/auth/refresh-token
  async refreshToken(req: Request, res: Response) {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(400).json({
        success: false,
        error: 'Refresh token não fornecido'
      });
    }

    try {
      const decoded = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET!) as any;

      const usuario = await prisma.usuario.findUnique({
        where: { id_usuario: decoded.id_usuario }
      });

      if (!usuario || !usuario.status_ativo) {
        return res.status(401).json({
          success: false,
          error: 'Usuário inválido'
        });
      }

      const novoToken = jwt.sign(
        {
          id_usuario: usuario.id_usuario,
          id_empresa: usuario.id_empresa,
          id_permissao: usuario.id_permissao,
          email: usuario.email
        },
        process.env.JWT_SECRET!,
        { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
      );

      return res.json({
        success: true,
        data: { token: novoToken }
      });
    } catch (error) {
      return res.status(401).json({
        success: false,
        error: 'Refresh token inválido ou expirado'
      });
    }
  }
};
