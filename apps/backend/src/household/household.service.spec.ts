import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { Role } from '@prisma/client';
import { HouseholdService } from './household.service';
import { PrismaService } from '../prisma/prisma.service';
import { EventsGateway } from '../events/events.gateway';

describe('HouseholdService - Currency Settings', () => {
  let service: HouseholdService;

  const mockPrisma = {
    household: {
      findUnique: jest.fn(),
      update: jest.fn(),
    },
    householdMember: {
      findUnique: jest.fn(),
    },
    auditLog: {
      create: jest.fn(),
    },
  };

  const mockEventsGateway = {
    emitHouseholdDataChanged: jest.fn(),
    notifyHouseholdChange: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        HouseholdService,
        { provide: PrismaService, useValue: mockPrisma },
        { provide: EventsGateway, useValue: mockEventsGateway },
      ],
    }).compile();

    service = module.get<HouseholdService>(HouseholdService);
  });

  it('returns household settings with defaultCurrency', async () => {
    mockPrisma.household.findUnique.mockResolvedValueOnce({
      id: 'h1',
      name: 'Hogar de Prueba',
      defaultCurrency: 'DOP',
    });

    const result = await service.getSettings('h1');
    expect(result).toEqual({
      id: 'h1',
      name: 'Hogar de Prueba',
      defaultCurrency: 'DOP',
    });
  });

  it('throws NotFoundException when household does not exist', async () => {
    mockPrisma.household.findUnique.mockResolvedValueOnce(null);
    await expect(service.getSettings('missing')).rejects.toThrow(NotFoundException);
  });

  it('updates defaultCurrency for ADMIN and emits WebSocket event', async () => {
    mockPrisma.householdMember.findUnique.mockResolvedValueOnce({
      id: 'm1',
      userId: 'u1',
      householdId: 'h1',
      role: Role.ADMIN,
    });
    mockPrisma.household.update.mockResolvedValueOnce({
      id: 'h1',
      name: 'Hogar de Prueba',
      defaultCurrency: 'DOP',
    });
    mockPrisma.auditLog.create.mockResolvedValueOnce({});

    const result = await service.updateDefaultCurrency('u1', 'h1', 'dop');

    expect(result).toEqual({
      id: 'h1',
      name: 'Hogar de Prueba',
      defaultCurrency: 'DOP',
    });
    expect(mockPrisma.household.update).toHaveBeenCalledWith({
      where: { id: 'h1' },
      data: { defaultCurrency: 'DOP' },
      select: { id: true, name: true, defaultCurrency: true },
    });
    expect(mockEventsGateway.emitHouseholdDataChanged).toHaveBeenCalledWith('h1', {
      entity: 'household',
      action: 'CURRENCY_UPDATED',
      defaultCurrency: 'DOP',
      userId: 'u1',
    });
  });

  it('rejects unsupported currency codes with BadRequestException', async () => {
    await expect(service.updateDefaultCurrency('u1', 'h1', 'XYZ')).rejects.toThrow(
      BadRequestException,
    );
    expect(mockPrisma.household.update).not.toHaveBeenCalled();
  });

  it('rejects VIEWER and DEPENDENT roles with ForbiddenException', async () => {
    mockPrisma.householdMember.findUnique.mockResolvedValueOnce({
      id: 'm2',
      userId: 'u2',
      householdId: 'h1',
      role: Role.VIEWER,
    });
    await expect(service.updateDefaultCurrency('u2', 'h1', 'EUR')).rejects.toThrow(
      ForbiddenException,
    );

    mockPrisma.householdMember.findUnique.mockResolvedValueOnce({
      id: 'm3',
      userId: 'u3',
      householdId: 'h1',
      role: Role.DEPENDENT,
    });
    await expect(service.updateDefaultCurrency('u3', 'h1', 'EUR')).rejects.toThrow(
      ForbiddenException,
    );

    expect(mockPrisma.household.update).not.toHaveBeenCalled();
  });

  it('allows COLLABORATOR to update household currency', async () => {
    mockPrisma.householdMember.findUnique.mockResolvedValueOnce({
      id: 'm4',
      userId: 'u4',
      householdId: 'h1',
      role: Role.COLLABORATOR,
    });
    mockPrisma.household.update.mockResolvedValueOnce({
      id: 'h1',
      name: 'Hogar de Prueba',
      defaultCurrency: 'EUR',
    });

    const result = await service.updateDefaultCurrency('u4', 'h1', 'EUR');
    expect(result.defaultCurrency).toBe('EUR');
  });
});
