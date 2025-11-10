export const empresasController = {
  // GET /api/empresas
  async getAll(req: AuthRequest, res: Response) {
    const empresas = await prisma.empresa.findMany({
      where: { status_ativo: true },
      orderBy: { nome_empresa: 'asc' }
    });

    return res.json({
      success: true,
      data: empresas
    });
  },

  // GET /api/empresas/:id
  async getById(req: AuthRequest, res: Response) {
    const { id } = req.params;

    const empresa = await prisma.empresa.findUnique({
      where: { id_empresa: Number(id) },
      include: {
        _count: {
          select: {
            usuarios: true,
            produtos: true,
            bens: true
          }
        }
      }
    });

    if (!empresa) {
      return res.status(404).json({
        success: false,
        error: 'Empresa não encontrada'
      });
    }

    return res.json({
      success: true,
      data: empresa
    });
  },

  // POST /api/empresas
  async create(req: AuthRequest, res: Response) {
    const { id_usuario } = req.user!;

    const empresa = await prisma.empresa.create({
      data: req.body
    });

    // Log de auditoria
    await prisma.logAuditoria.create({
      data: {
        id_empresa: empresa.id_empresa,
        id_usuario,
        modulo: 'Empresas',
        acao: 'Criação',
        descricao: `Empresa criada: ${empresa.nome_empresa}`,
        ip_address: req.ip,
        user_agent: req.get('user-agent'),
        dados_novos: empresa
      }
    });

    return res.status(201).json({
      success: true,
      data: empresa,
      message: 'Empresa criada com sucesso'
    });
  },

  // PUT /api/empresas/:id
  async update(req: AuthRequest, res: Response) {
    const { id } = req.params;
    const { id_usuario, id_empresa: empresaUsuario } = req.user!;

    const empresaAnterior = await prisma.empresa.findUnique({
      where: { id_empresa: Number(id) }
    });

    if (!empresaAnterior) {
      return res.status(404).json({
        success: false,
        error: 'Empresa não encontrada'
      });
    }

    const empresa = await prisma.empresa.update({
      where: { id_empresa: Number(id) },
      data: req.body
    });

    // Log de auditoria
    await prisma.logAuditoria.create({
      data: {
        id_empresa: empresaUsuario,
        id_usuario,
        modulo: 'Empresas',
        acao: 'Atualização',
        descricao: `Empresa atualizada: ${empresa.nome_empresa}`,
        ip_address: req.ip,
        user_agent: req.get('user-agent'),
        dados_anteriores: empresaAnterior,
        dados_novos: empresa
      }
    });

    return res.json({
      success: true,
      data: empresa,
      message: 'Empresa atualizada com sucesso'
    });
  },

  // DELETE /api/empresas/:id
  async delete(req: AuthRequest, res: Response) {
    const { id } = req.params;
    const { id_usuario, id_empresa: empresaUsuario } = req.user!;

    const empresa = await prisma.empresa.findUnique({
      where: { id_empresa: Number(id) }
    });

    if (!empresa) {
      return res.status(404).json({
        success: false,
        error: 'Empresa não encontrada'
      });
    }

    await prisma.empresa.update({
      where: { id_empresa: Number(id) },
      data: { status_ativo: false }
    });

    // Log de auditoria
    await prisma.logAuditoria.create({
      data: {
        id_empresa: empresaUsuario,
        id_usuario,
        modulo: 'Empresas',
        acao: 'Desativação',
        descricao: `Empresa desativada: ${empresa.nome_empresa}`,
        ip_address: req.ip,
        user_agent: req.get('user-agent'),
        dados_anteriores: empresa
      }
    });

    return res.json({
      success: true,
      message: 'Empresa desativada com sucesso'
    });
  }
};
