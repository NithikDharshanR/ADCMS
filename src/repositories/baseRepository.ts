import prisma from '../config/prisma';

export abstract class BaseRepository<T> {
  protected model: any;

  constructor(model: any) {
    this.model = model;
  }

  async findAll(params?: any): Promise<T[]> {
    return this.model.findMany(params);
  }

  async findById(id: number, params?: any): Promise<T | null> {
    return this.model.findUnique({
      where: { id },
      ...params,
    });
  }

  async findOne(params: any): Promise<T | null> {
    return this.model.findFirst(params);
  }

  async create(data: any): Promise<T> {
    return this.model.create({ data });
  }

  async update(id: number, data: any): Promise<T> {
    return this.model.update({
      where: { id },
      data,
    });
  }

  async delete(id: number): Promise<T> {
    return this.model.delete({
      where: { id },
    });
  }

  async count(params?: any): Promise<number> {
    return this.model.count(params);
  }
}
