import db from '../../src/config/db';
import bcrypt from 'bcrypt';
import { seedOwner } from '../../src/database/seeds/productionSeed';

let mockOwners = [] as any[];
let mockUserByEmail = undefined as any;
const mockUpdate = jest.fn().mockResolvedValue(1);
const mockInsert = jest.fn().mockResolvedValue([4]);

jest.mock('../../src/config/db', () => {
  const dbFn = jest.fn((tableName) => {
    return {
      where: jest.fn((condition) => {
        if (condition && condition.role === 'owner') {
          return Promise.resolve(mockOwners) as any;
        }
        if (condition && condition.email) {
          return {
            first: jest.fn().mockResolvedValue(mockUserByEmail),
            update: mockUpdate
          };
        }
        return {
          first: jest.fn(),
          update: mockUpdate
        };
      }),
      insert: mockInsert
    };
  }) as any;
  
  dbFn.raw = jest.fn().mockResolvedValue({ rows: [] });
  dbFn.destroy = jest.fn();
  
  return {
    __esModule: true,
    default: dbFn,
  };
});

jest.mock('bcrypt', () => ({
  hash: jest.fn().mockResolvedValue('hashed_password_mock'),
}));

describe('productionSeed - seedOwner', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    jest.clearAllMocks();
    process.env = { ...originalEnv, OWNER_EMAIL: 'owner@example.com', OWNER_NAME: 'System Owner', OWNER_PASSWORD: 'password' };
    mockOwners = [];
    mockUserByEmail = undefined;
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  it('Case A: Existing owner email (updates role, does not change password)', async () => {
    const existingUser = { id: 3, email: 'owner@example.com', role: 'admin', password_hash: 'old_hash' };
    mockUserByEmail = existingUser;

    await seedOwner();

    expect(mockUpdate).toHaveBeenCalledWith({ role: 'owner', is_active: true });
    expect(bcrypt.hash).not.toHaveBeenCalled(); 
    expect(mockInsert).not.toHaveBeenCalled(); 
  });

  it('Case B: Owner does not exist (creates exactly one Owner)', async () => {
    mockUserByEmail = undefined;

    await seedOwner();

    expect(bcrypt.hash).toHaveBeenCalledWith(expect.any(String), expect.any(Number));
    expect(mockInsert).toHaveBeenCalledWith(expect.objectContaining({
      email: expect.any(String),
      role: 'owner',
      password_hash: 'hashed_password_mock'
    }));
  });

  it('Case C: Different Owner already exists (fails safely)', async () => {
    const otherOwner = { id: 5, email: 'different@example.com', role: 'owner' };
    mockOwners = [otherOwner];
    
    await expect(seedOwner()).rejects.toThrow(/already exists with a different email/);
    
    expect(mockUpdate).not.toHaveBeenCalled();
    expect(mockInsert).not.toHaveBeenCalled();
  });

  it('Existing owner already correct (makes no destructive changes)', async () => {
    const existingUser = { id: 3, email: 'owner@example.com', role: 'owner' };
    mockOwners = [existingUser];
    mockUserByEmail = existingUser;
    
    await seedOwner();
    
    expect(mockUpdate).not.toHaveBeenCalled();
    expect(mockInsert).not.toHaveBeenCalled();
    expect(bcrypt.hash).not.toHaveBeenCalled();
  });
});
