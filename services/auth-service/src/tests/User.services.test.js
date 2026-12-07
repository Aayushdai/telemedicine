import { beforeEach, describe, it, mock } from 'node:test';
import assert from 'node:assert/strict';

const transaction = { LOCK: { UPDATE: 'UPDATE' } };
let loginUserRecord;
let refreshUserRecord;
let storedRefreshToken;
let doctorTokenPayload;

const UserRepository = {
  findByEmail: mock.fn(async () => loginUserRecord),
  findById: mock.fn(async () => refreshUserRecord),
};
const refreshTokenRepository = {
  findByUserId: mock.fn(async () => null),
  findByTokenHash: mock.fn(async () => storedRefreshToken),
  deleteById: mock.fn(async () => 1),
  deleteByUserId: mock.fn(async () => 1),
};
const sequelize = {
  transaction: mock.fn(async (callback) => callback(transaction)),
};
const generateToken = mock.fn(() => 'access-token');
const bcrypt = {
  compare: mock.fn(async () => true),
};
const refreshTokenUtils = {
  assertActiveRefreshToken: mock.fn(),
  getRefreshTokenExpiresAt: mock.fn(),
  hashRefreshToken: mock.fn(() => 'hashed-refresh-token'),
  verifyRefreshToken: mock.fn(() => doctorTokenPayload),
};

const serviceUrl = new URL('../services/User.services.js', import.meta.url);
mock.module(new URL('../repositories/User.repo.js', serviceUrl).href, {
  exports: { default: UserRepository },
});
mock.module(new URL('../repositories/Refresh_token.repo.js', serviceUrl).href, {
  exports: { default: refreshTokenRepository },
});
mock.module(new URL('../../../../shared/config/database.js', serviceUrl).href, {
  exports: { default: sequelize },
});
mock.module(new URL('../utils/token.js', serviceUrl).href, {
  exports: { default: generateToken },
});
mock.module(new URL('../utils/refreshToken.js', serviceUrl).href, {
  exports: refreshTokenUtils,
});
mock.module('bcrypt', {
  exports: { default: bcrypt },
});

const { loginUser, refreshAccessToken, revokeUserRefreshTokens } = await import(serviceUrl.href);

beforeEach(() => {
  loginUserRecord = null;
  refreshUserRecord = { id: 21, account_status: 'ACTIVE' };
  storedRefreshToken = {
    id: 12,
    user_id: 21,
    token_hash: 'hashed-refresh-token',
    expires_at: new Date(Date.now() + 60_000),
  };
  doctorTokenPayload = { userId: 21, role: 'PATIENT', exp: Math.floor(Date.now() / 1000) + 60 };

  for (const fn of [
    UserRepository.findByEmail,
    UserRepository.findById,
    refreshTokenRepository.findByUserId,
    refreshTokenRepository.findByTokenHash,
    refreshTokenRepository.deleteById,
    refreshTokenRepository.deleteByUserId,
    sequelize.transaction,
    generateToken,
    bcrypt.compare,
    refreshTokenUtils.assertActiveRefreshToken,
    refreshTokenUtils.getRefreshTokenExpiresAt,
    refreshTokenUtils.hashRefreshToken,
    refreshTokenUtils.verifyRefreshToken,
  ]) {
    fn.mock.resetCalls();
  }
});

describe('loginUser', () => {
  it('returns invalid credentials for an unknown email without querying refresh tokens', async () => {
    await assert.rejects(loginUser('missing@example.com', 'password'), {
      message: 'Invalid email or password',
    });

    assert.equal(refreshTokenRepository.findByUserId.mock.callCount(), 0);
    assert.equal(bcrypt.compare.mock.callCount(), 0);
  });

  it('rejects a suspended account with the suspended-account error', async () => {
    loginUserRecord = {
      id: 21,
      account_status: 'SUSPENDED',
      password: 'hashed-password',
    };
    refreshTokenRepository.findByUserId.mock.mockImplementation(async () => storedRefreshToken);

    await assert.rejects(loginUser('suspended@example.com', 'password'), {
      message: 'This account is suspended',
    });

    assert.equal(bcrypt.compare.mock.callCount(), 1);
    assert.equal(refreshTokenRepository.findByUserId.mock.callCount(), 0);
    assert.equal(generateToken.mock.callCount(), 0);
  });
});

describe('refreshAccessToken', () => {
  it('rejects refresh attempts for suspended or inactive accounts', async (t) => {
    for (const [status, message] of [
      ['SUSPENDED', 'This account is suspended'],
      ['INACTIVE', 'This account is inactive'],
    ]) {
      await t.test(status, async () => {
        refreshUserRecord = { id: 21, account_status: status };

        await assert.rejects(refreshAccessToken('refresh-token'), { message });
        assert.equal(generateToken.mock.callCount(), 0);
        assert.deepEqual(UserRepository.findById.mock.calls.at(-1).arguments[1], {
          transaction,
          lock: transaction.LOCK.UPDATE,
        });
      });
    }
  });

  it('issues an access token for an active account', async () => {
    const result = await refreshAccessToken('refresh-token');

    assert.deepEqual(result, { accessToken: 'access-token' });
    assert.equal(generateToken.mock.callCount(), 1);
    assert.equal(UserRepository.findById.mock.callCount(), 1);
  });
});

describe('revokeUserRefreshTokens', () => {
  it('deletes stored refresh tokens for the specified user', async () => {
    await revokeUserRefreshTokens(21);

    assert.deepEqual(refreshTokenRepository.deleteByUserId.mock.calls[0].arguments, [21]);
  });
});
