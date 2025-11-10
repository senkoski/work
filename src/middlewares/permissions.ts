import { Response, NextFunction } from 'express';
import { AuthRequest } from './auth';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const checkPermission = (requiredPermission: keyof Omit<any, 'id_permissao' | 'nome_permissao' | 'descricao' | 'nivel_acesso' | 'data_criacao'>) => {
  return async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          error: 'Não autenticado'
        });
      }

      const permissao = await prisma.permissao.findUnique({
        where: { id_permissao: req.user.id_permissao }
      });

      if (!permissao) {
        return res.status(403).json({
          success: false,
          error: 'Permissão não encontrada'
        });
      }

      // Admin tem acesso a tudo
      if (permissao.nivel_acesso === 1) {
        return next();
      }

      // Verificar permissão específica
      if (!(permissao as any)[requiredPermission]) {
        return res.status(403).json({
          success: false,
          error: 'Você não tem permissão para realizar esta ação'
        });
      }

      next();
    } catch (error) {
      next(error);
    }
  };
};