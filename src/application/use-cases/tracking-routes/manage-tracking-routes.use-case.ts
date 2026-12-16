export class ManageTrackingRoutesUseCase {
  create(input: Record<string, unknown>): string {
    void input;
    return 'This action adds a new trackingRoute';
  }

  findAll(): string {
    return 'This action returns all trackingRoutes';
  }

  findOne(id: number): string {
    return `This action returns a #${id} trackingRoute`;
  }

  update(id: number, input: Record<string, unknown>): string {
    void input;
    return `This action updates a #${id} trackingRoute`;
  }

  remove(id: number): string {
    return `This action removes a #${id} trackingRoute`;
  }
}
