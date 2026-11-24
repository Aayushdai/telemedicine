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

  async deleteById(tokenId) {
    const deletedRowsCount = await RefreshToken.destroy({
      where: {
        id: tokenId,
      },
    });
    return deletedRowsCount > 0;
  }
}

export default new RefreshTokenrepository();
