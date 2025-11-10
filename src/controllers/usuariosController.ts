export const usuariosController = {
  // GET /api/usuarios
  async getAll(req: AuthRequest, res: Response) {
    const { id_empresa } = req.user!;

    const usuarios = await prisma.usuario.findMany({
      where: { id_empresa },
      include: {
        permissao: true,
        cargo: true
      },
      orderBy: { nome: 'asc' }
    });

    const usuariosSemSenha = usuarios.map(({ senha_usuario, ...u }) => u);

    return res.json({
      success: true,
      data: usuariosSemSenha
    });
  },

  // GET /api/usuarios/:id
  async getById(req: AuthRequest, res: Response) {
    const { id } = req.params;
    const { id_empresa } = req.user!;

    const usuario = await prisma.usuario.findFirst({
      where: {
        id_usuario: Number(id),
        id_empresa
      },
      include: {
        permissao: true,
        cargo: true,
        empresa: true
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

  // POST /api/usuarios
  async create(req: AuthRequest, res: Response) {
    const { id_empresa, id_usuario } = req.user!;
    const { senha, ...dadosUsuario } = req.body;

    const senhaHash = await bcrypt.hash(senha, 10);

    const usuario = await prisma.usuario.create({
      data: {
        ...dadosUsuario,
        senha_usuario: senhaHash,
        id_empresa
      },
      include: {
        permissao: true,
        cargo: true
      }
    });

    // Log de auditoria
    await prisma.logAuditoria.create({
      data: {
        id_empresa,
        id_usuario,
        modulo: 'Usuários',
        acao: 'Criação',
        descricao: `Usuário criado: ${usuario.nome}`,
        ip_address: req.ip,
        user_agent: req.get('user-agent'),
        dados_novos: { ...usuario, senha_usuario: undefined }
      }
    });

    const { senha_usuario, ...usuarioSemSenha } = usuario;

    return res.status(201).json({
      success: true,
      data: usuarioSemSenha,
      message: 'Usuário criado com sucesso'
    });
  },

  // PUT /api/usuarios/:id
  async update(req: AuthRequest, res: Response) {
    const { id } = req.params;
    const { id_empresa, id_usuario } = req.user!;

    const usuarioAnterior = await prisma.usuario.findFirst({
      where: {
        id_usuario: Number(id),
        id_empresa
      }
    });

    if (!usuarioAnterior) {
      return res.status(404).json({
        success: false,
        error: 'Usuário não encontrado'
      });
    }

    const { senha, ...dadosAtualizacao } = req.body;
    const dataUpdate: any = dadosAtualizacao;

    if (senha) {
      dataUpdate.senha_usuario = await bcrypt.hash(senha, 10);
    }

    const usuario = await prisma.usuario.update({
      where: { id_usuario: Number(id) },
      data: dataUpdate,
      include: {
        permissao: true,
        cargo: true
      }
    });

    // Log de auditoria
    await prisma.logAuditoria.create({
      data: {
        id_empresa,
        id_usuario,
        modulo: 'Usuários',
        acao: 'Atualização',
        descricao: `Usuário atualizado: ${usuario.nome}`,
        ip_address: req.ip,
        user_agent: req.get('user-agent'),
        dados_anteriores: { ...usuarioAnterior, senha_usuario: undefined },
        dados_novos: { ...usuario, senha_usuario: undefined }
      }
    });

    const { senha_usuario, ...usuarioSemSenha } = usuario;

    return res.json({
      success: true,
      data: usuarioSemSenha,
      message: 'Usuário atualizado com sucesso'
    });
  },

  // DELETE /api/usuarios/:id
  async delete(req: AuthRequest, res: Response) {
    const { id } = req.params;
    const { id_empresa, id_usuario } = req.user!;

    const usuario = await prisma.usuario.findFirst({
      where: {
        id_usuario: Number(id),
        id_empresa
      }
    });

    if (!usuario) {
      return res.status(404).json({
        success: false,
        error: 'Usuário não encontrado'
      });
    }

    await prisma.usuario.update({
      where: { id_usuario: Number(id) },
      data: { status_ativo: false }
    });

    // Log de auditoria
    await prisma.logAuditoria.create({
      data: {
        id_empresa,
        id_usuario,
        modulo: 'Usuários',
        acao: 'Desativação',
        descricao: `Usuário desativado: ${usuario.nome}`,
        ip_address: req.ip,
        user_agent: req.get('user-agent'),
        dados_anteriores: usuario
      }
    });

    return res.json({
      success: true,
      message: 'Usuário desativado com sucesso'
    });
  },

  // PATCH /api/usuarios/:id/status
  async toggleStatus(req: AuthRequest, res: Response) {
    const { id } = req.params;
    const { id_empresa, id_usuario } = req.user!;
    const { status_ativo } = req.body;

    const usuario = await prisma.usuario.findFirst({
      where: {
        id_usuario: Number(id),
        id_empresa
      }
    });

    if (!usuario) {
      return res.status(404).json({
        success: false,
        error: 'Usuário não encontrado'
      });
    }

    const usuarioAtualizado = await prisma.usuario.update({
      where: { id_usuario: Number(id) },
      data: { status_ativo }
    });

    // Log de auditoria
    await prisma.logAuditoria.create({
      data: {
        id_empresa,
        id_usuario,
        modulo: 'Usuários',
        acao: 'Alteração de Status',
        descricao: `Status do usuário ${usuario.nome} alterado para ${status_ativo ? 'ativo' : 'inativo'}`,
        ip_address: req.ip,
        user_agent: req.get('user-agent')
      }
    });

    return res.json({
      success: true,
      data: usuarioAtualizado,
      message: 'Status atualizado com sucesso'
    });
  }
};