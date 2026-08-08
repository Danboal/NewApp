import { Injectable } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import { Repository } from 'typeorm'
import { ProfileEntity } from './entities/profile.entity'

@Injectable()
export class UsersRepository {
  constructor(
    @InjectRepository(ProfileEntity)
    private readonly repo: Repository<ProfileEntity>,
  ) {}

  async findById(id: string): Promise<ProfileEntity | null> {
    return this.repo.findOne({ where: { id } })
  }

  async upsertProfile(id: string, email: string | null, displayName: string | null): Promise<ProfileEntity> {
    let profile = await this.findById(id)
    if (!profile) {
      profile = this.repo.create({ id, email, displayName })
    } else {
      profile.email = email
      profile.displayName = displayName
    }
    return this.repo.save(profile)
  }

  async findByIds(ids: string[]): Promise<ProfileEntity[]> {
    if (ids.length === 0) {
      return []
    }
    return this.repo
      .createQueryBuilder('p')
      .where('p.id IN (:...ids)', { ids })
      .getMany()
  }
}
