import UsersDao from '../dao/users.dao.js';

export default class UsersRepository {
  constructor() {
    this.dao = new UsersDao();
  }

  async getUserByEmail(email) {
    return await this.dao.findByEmail(email);
  }

  async createUser(userData) {
    return await this.dao.save(userData);
  }
}