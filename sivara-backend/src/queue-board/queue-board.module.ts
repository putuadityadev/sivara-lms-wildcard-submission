import { Module } from '@nestjs/common';
import { BullBoardModule } from '@bull-board/nestjs';
import { ExpressAdapter } from '@bull-board/express';
import { BullMQAdapter } from '@bull-board/api/bullMQAdapter';
import { BullModule } from '@nestjs/bullmq';

/**
 * BullBoardModule setup for monitoring BullMQ queues.
 * Accessible at: http://localhost:3001/admin/queues
 *
 * This is similar to Laravel Horizon — provides a real-time dashboard
 * to monitor job status (active, completed, failed, delayed, waiting).
 */
@Module({
  imports: [
    BullBoardModule.forRoot({
      route: '/admin/queues',
      adapter: ExpressAdapter,
    }),
    BullBoardModule.forFeature({
      name: 'exam-grading',
      adapter: BullMQAdapter,
    }),
  ],
})
export class QueueBoardModule {}
