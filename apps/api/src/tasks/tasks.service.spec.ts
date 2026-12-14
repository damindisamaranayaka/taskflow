import { NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateTaskDto } from './dto/update-task.dto';
import { TasksService } from './tasks.service';

describe('TasksService', () => {
  let service: TasksService;

  const prisma = {
    task: {
      create: jest.fn(),
      findMany: jest.fn(),
      count: jest.fn(),
      findFirst: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
  };

  const userId = 'user-1';
  const task = { id: 'task-1', title: 'Write report', userId };

  beforeEach(async () => {
    jest.clearAllMocks();

    const moduleRef = await Test.createTestingModule({
      providers: [TasksService, { provide: PrismaService, useValue: prisma }],
    }).compile();

    service = moduleRef.get(TasksService);
  });

    describe('create', () => {
    it('attaches the owner and converts dueDate to a Date', async () => {
      prisma.task.create.mockResolvedValue(task);

      await service.create({ title: 'Write report', dueDate: '2026-12-20' }, userId);

      expect(prisma.task.create).toHaveBeenCalledWith({
        data: {
          title: 'Write report',
          dueDate: new Date('2026-12-20'),
          userId,
        },
      });
    });
  });

    describe('findAll', () => {
    beforeEach(() => {
      prisma.task.findMany.mockResolvedValue([task]);
      prisma.task.count.mockResolvedValue(25);
    });

    it("only queries the logged-in user's tasks and returns pagination meta", async () => {
      const result = await service.findAll({ page: 2, limit: 10 }, userId);

      expect(prisma.task.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ userId }),
          skip: 10,
          take: 10,
        }),
      );
      expect(prisma.task.count).toHaveBeenCalledWith({
        where: expect.objectContaining({ userId }),
      });
      expect(result).toEqual({
        data: [task],
        meta: { total: 25, page: 2, limit: 10, totalPages: 3 },
      });
    });

    it('applies the status and search filters', async () => {
      await service.findAll({ status: 'PENDING', search: 'report' }, userId);

      const args = prisma.task.findMany.mock.calls[0][0];
      expect(args.where.status).toBe('PENDING');
      expect(args.where.OR).toHaveLength(2);
    });
  });

    describe('findOne', () => {
    it('returns the task when it belongs to the user', async () => {
      prisma.task.findFirst.mockResolvedValue(task);

      await expect(service.findOne('task-1', userId)).resolves.toEqual(task);
      expect(prisma.task.findFirst).toHaveBeenCalledWith({
        where: { id: 'task-1', userId },
      });
    });

    it('throws NotFoundException when the task is missing or owned by someone else', async () => {
      prisma.task.findFirst.mockResolvedValue(null);

      await expect(service.findOne('task-1', 'other-user')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

    describe('update', () => {
    it('updates a task owned by the user', async () => {
      prisma.task.findFirst.mockResolvedValue(task);
      prisma.task.update.mockResolvedValue({ ...task, title: 'New title' });

      await service.update('task-1', { title: 'New title' }, userId);

      expect(prisma.task.update).toHaveBeenCalledWith({
        where: { id: 'task-1' },
        data: { title: 'New title', dueDate: undefined },
      });
    });

    it('clears the due date when null is sent', async () => {
      prisma.task.findFirst.mockResolvedValue(task);
      prisma.task.update.mockResolvedValue(task);

      await service.update(
        'task-1',
        { dueDate: null } as unknown as UpdateTaskDto,
        userId,
      );

      expect(prisma.task.update).toHaveBeenCalledWith({
        where: { id: 'task-1' },
        data: { dueDate: null },
      });
    });

    it("does not update another user's task", async () => {
      prisma.task.findFirst.mockResolvedValue(null);

      await expect(
        service.update('task-1', { title: 'Hacked' }, 'other-user'),
      ).rejects.toThrow(NotFoundException);
      expect(prisma.task.update).not.toHaveBeenCalled();
    });
  });

    describe('updateStatus', () => {
    it('changes only the status', async () => {
      prisma.task.findFirst.mockResolvedValue(task);
      prisma.task.update.mockResolvedValue({ ...task, status: 'COMPLETED' });

      await service.updateStatus('task-1', { status: 'COMPLETED' }, userId);

      expect(prisma.task.update).toHaveBeenCalledWith({
        where: { id: 'task-1' },
        data: { status: 'COMPLETED' },
      });
    });
  });

  describe('remove', () => {
    it('deletes a task owned by the user', async () => {
      prisma.task.findFirst.mockResolvedValue(task);
      prisma.task.delete.mockResolvedValue(task);

      await service.remove('task-1', userId);

      expect(prisma.task.delete).toHaveBeenCalledWith({ where: { id: 'task-1' } });
    });

    it("does not delete another user's task", async () => {
      prisma.task.findFirst.mockResolvedValue(null);

      await expect(service.remove('task-1', 'other-user')).rejects.toThrow(
        NotFoundException,
      );
      expect(prisma.task.delete).not.toHaveBeenCalled();
    });
  });
});