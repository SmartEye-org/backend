export class ManageNgsiLdsUseCase {
  create(input: Record<string, unknown>): string {
    void input;
    return 'This action adds a new ngsiLd';
  }

  findAll(): string {
    return 'This action returns all ngsiLds';
  }

  findOne(id: number): string {
    return `This action returns a #${id} ngsiLd`;
  }

  update(id: number, input: Record<string, unknown>): string {
    void input;
    return `This action updates a #${id} ngsiLd`;
  }

  remove(id: number): string {
    return `This action removes a #${id} ngsiLd`;
  }
}
