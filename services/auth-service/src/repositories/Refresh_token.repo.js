import RefreshToken from '../models/refresh_token.js';
class RefreshTokenrepository {
  async create(tokenData, options = {}) {
    return await RefreshToken.create(tokenData, options);
  }

  async findByTokenHash(tokenHash, options = {}) {
    return await RefreshToken.findOne({
      where: {
        token_hash: tokenHash,
      },
      ...options,
    });
  }

  async findByUserId(userId, options = {}) {
    return await RefreshToken.findOne({
      where: {
        user_id: userId,
      },
      order: [['created_at', 'DESC']],
      ...options,
    });
  }

  async findById(tokenId) {
    return await RefreshToken.findByPk(tokenId);
  }

  async revokeById(tokenId, options = {}) {
    const [updatedRowsCount] = await RefreshToken.update(
      {
        revoked_at: new Date(),
      },
      {
        where: {
          id: tokenId,
          revoked_at: null,
        },
        ...options,
      },
    );
    return updatedRowsCount > 0;
  }

  async deleteById(tokenId, options = {}) {
    const deletedRowsCount = await RefreshToken.destroy({
      where: {
        id: tokenId,
      },
      ...options,
    });
    return deletedRowsCount > 0;
  }

  async deleteByUserId(userId, options = {}) {
    return await RefreshToken.destroy({
      where: {
        user_id: userId,
      },
      ...options,
    });
  }
}

export default new RefreshTokenrepository();
