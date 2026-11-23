import RefreshToken from '../models/refresh_token.js';

class RefreshTokenrepository {
  async create(tokenData) {
    return await RefreshToken.create(tokenData);
  }

  async findByTokenHash(tokenHash) {
    return await RefreshToken.findOne({
      where: {
        token_hash: tokenHash,
      },
    });
  }

  async findById(tokenId) {
    return await RefreshToken.findByPk(tokenId);
  }

  async revokeById(tokenId) {
    const [updatedRowsCount] = await RefreshToken.update(
      {
        revoked_at: new Date(),
      },
      {
        where: {
          id: tokenId,
          revoked_at: null,
        },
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
