import {
  Controller,
  Get,
  Post,
  Put,
  Body,
  Param,
  Query,
  UseGuards,
  Logger,
  Res,
  BadRequestException,
} from '@nestjs/common';
import { Response } from 'express';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { RbacGuard } from '../guards/rbac.guard';
import { RequireRoles } from '../decorators/require-roles.decorator';
import { UserRole } from '../../../prisma/generated/marketplace';
import { AdminModerationService } from '../services/admin-moderation.service';

/**
 * Admin Moderation Controller
 * Back Office endpoints for:
 * - Listing verification and approval
 * - Payment status verification (Clictopay, Flouci, Manual)
 * - Dispute investigation and resolution
 * - User suspension and moderation
 * - Report review
 * 
 * RBAC Roles:
 * - ADMIN: Full access
 * - MODERATOR: Verification and dispute resolution
 * - SUPPORT_AGENT: Read-only access for support
 */
@ApiTags('Admin - Moderation')
@Controller('api/admin/moderation')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RbacGuard)
export class AdminModerationController {
  private readonly logger = new Logger(AdminModerationController.name);

  constructor(private adminService: AdminModerationService) {}

  // ==========================================
  // LISTING MANAGEMENT
  // ==========================================

  /**
   * Get pending listings for verification
   * GET /api/admin/moderation/listings/pending
   */
  @Get('listings/pending')
  @RequireRoles(UserRole.ADMIN, UserRole.MODERATOR)
  @ApiOperation({ summary: 'Get pending listings for approval' })
  async getPendingListings(page: number = 1, limit: number = 20) {
    this.logger.debug(`Fetching pending listings - page: ${page}, limit: ${limit}`);

    return this.adminService.getPendingListings(page, limit);
  }

  /**
   * Get listing details for verification
   * GET /api/admin/moderation/listings/:listingId
   */
  @Get('listings/:listingId')
  @RequireRoles(UserRole.ADMIN, UserRole.MODERATOR)
  @ApiOperation({ summary: 'Get listing details for review' })
  async getListingDetails(listingId: string) {
    this.logger.debug(`Fetching listing details: ${listingId}`);

    return this.adminService.getListingDetails(listingId);
  }

  /**
   * Approve listing
   * POST /api/admin/moderation/listings/:listingId/approve
   */
  @Post('listings/:listingId/approve')
  @RequireRoles(UserRole.ADMIN, UserRole.MODERATOR)
  @ApiOperation({ summary: 'Approve a listing' })
  async approveListing(listingId: string, body: { notes?: string }, res: Response) {
    this.logger.log(`Approving listing: ${listingId}`);

    try {
      const result = await this.adminService.approveListing(listingId, body.notes);
      res.status(200).json(result);
    } catch (error) {
      this.logger.error(`Error approving listing: ${error.message}`);
      res.status(400).json({ error: error.message });
    }
  }

  /**
   * Reject listing
   * POST /api/admin/moderation/listings/:listingId/reject
   */
  @Post('listings/:listingId/reject')
  @RequireRoles(UserRole.ADMIN, UserRole.MODERATOR)
  @ApiOperation({ summary: 'Reject a listing with reason' })
  async rejectListing(listingId: string, body: { reason: string; notes?: string }, res: Response) {
    if (!body.reason) {
      throw new BadRequestException('Rejection reason is required');
    }

    this.logger.log(`Rejecting listing: ${listingId} - Reason: ${body.reason}`);

    try {
      const result = await this.adminService.rejectListing(
        listingId,
        body.reason,
        body.notes,
      );
      res.status(200).json(result);
    } catch (error) {
      this.logger.error(`Error rejecting listing: ${error.message}`);
      res.status(400).json({ error: error.message });
    }
  }

  /**
   * Suspend/Delist listing
   * POST /api/admin/moderation/listings/:listingId/suspend
   */
  @Post('listings/:listingId/suspend')
  @RequireRoles(UserRole.ADMIN, UserRole.MODERATOR)
  @ApiOperation({ summary: 'Suspend/delist a listing' })
  async suspendListing(listingId: string, body: { reason: string }, res: Response) {
    this.logger.log(`Suspending listing: ${listingId}`);

    try {
      const result = await this.adminService.suspendListing(listingId, body.reason);
      res.status(200).json(result);
    } catch (error) {
      this.logger.error(`Error suspending listing: ${error.message}`);
      res.status(400).json({ error: error.message });
    }
  }

  // ==========================================
  // PAYMENT VERIFICATION
  // ==========================================

  /**
   * Get pending manual payments for verification
   * GET /api/admin/moderation/payments/pending
   */
  @Get('payments/pending')
  @RequireRoles(UserRole.ADMIN, UserRole.MODERATOR)
  @ApiOperation({ summary: 'Get pending manual payments for verification' })
  async getPendingPayments(method?: string, page: number = 1, limit: number = 20) {
    this.logger.debug(`Fetching pending payments - method: ${method}, page: ${page}`);

    return this.adminService.getPendingPayments(method, page, limit);
  }

  /**
   * Get payment details
   * GET /api/admin/moderation/payments/:paymentId
   */
  @Get('payments/:paymentId')
  @RequireRoles(UserRole.ADMIN, UserRole.MODERATOR)
  @ApiOperation({ summary: 'Get payment details for verification' })
  async getPaymentDetails(paymentId: string) {
    this.logger.debug(`Fetching payment details: ${paymentId}`);

    return this.adminService.getPaymentDetails(paymentId);
  }

  /**
   * Verify manual payment (USSD/Bank Transfer)
   * POST /api/admin/moderation/payments/:paymentId/verify
   */
  @Post('payments/:paymentId/verify')
  @RequireRoles(UserRole.ADMIN, UserRole.MODERATOR)
  @ApiOperation({ summary: 'Verify manual payment completion' })
  async verifyPayment(paymentId: string, body: { notes?: string }, res: Response) {
    this.logger.log(`Verifying payment: ${paymentId}`);

    try {
      const result = await this.adminService.verifyManualPayment(paymentId, body.notes);
      res.status(200).json(result);
    } catch (error) {
      this.logger.error(`Error verifying payment: ${error.message}`);
      res.status(400).json({ error: error.message });
    }
  }

  /**
   * Reject/Refund payment
   * POST /api/admin/moderation/payments/:paymentId/reject
   */
  @Post('payments/:paymentId/reject')
  @RequireRoles(UserRole.ADMIN, UserRole.MODERATOR)
  @ApiOperation({ summary: 'Reject and refund payment' })
  async rejectPayment(paymentId: string, body: { reason: string; notes?: string }, res: Response) {
    if (!body.reason) {
      throw new BadRequestException('Rejection reason is required');
    }

    this.logger.log(`Rejecting payment: ${paymentId} - Reason: ${body.reason}`);

    try {
      const result = await this.adminService.rejectPayment(paymentId, body.reason, body.notes);
      res.status(200).json(result);
    } catch (error) {
      this.logger.error(`Error rejecting payment: ${error.message}`);
      res.status(400).json({ error: error.message });
    }
  }

  // ==========================================
  // DISPUTE MANAGEMENT
  // ==========================================

  /**
   * Get open disputes
   * GET /api/admin/moderation/disputes/open
   */
  @Get('disputes/open')
  @RequireRoles(UserRole.ADMIN, UserRole.MODERATOR)
  @ApiOperation({ summary: 'Get open disputes for investigation' })
  async getOpenDisputes(page: number = 1, limit: number = 20) {
    this.logger.debug(`Fetching open disputes - page: ${page}`);

    return this.adminService.getOpenDisputes(page, limit);
  }

  /**
   * Get dispute details
   * GET /api/admin/moderation/disputes/:disputeId
   */
  @Get('disputes/:disputeId')
  @RequireRoles(UserRole.ADMIN, UserRole.MODERATOR)
  @ApiOperation({ summary: 'Get dispute details for investigation' })
  async getDisputeDetails(disputeId: string) {
    this.logger.debug(`Fetching dispute details: ${disputeId}`);

    return this.adminService.getDisputeDetails(disputeId);
  }

  /**
   * Add investigation notes to dispute
   * PUT /api/admin/moderation/disputes/:disputeId/notes
   */
  @Put('disputes/:disputeId/notes')
  @RequireRoles(UserRole.ADMIN, UserRole.MODERATOR)
  @ApiOperation({ summary: 'Add investigation notes to dispute' })
  async addDisputeNotes(disputeId: string, body: { notes: string }, res: Response) {
    this.logger.log(`Adding notes to dispute: ${disputeId}`);

    try {
      const result = await this.adminService.addDisputeNotes(disputeId, body.notes);
      res.status(200).json(result);
    } catch (error) {
      this.logger.error(`Error adding notes: ${error.message}`);
      res.status(400).json({ error: error.message });
    }
  }

  /**
   * Resolve dispute
   * POST /api/admin/moderation/disputes/:disputeId/resolve
   */
  @Post('disputes/:disputeId/resolve')
  @RequireRoles(UserRole.ADMIN, UserRole.MODERATOR)
  @ApiOperation({ summary: 'Resolve dispute with decision' })
  async resolveDispute(disputeId: string, body: { resolution: 'BUYER_WIN' | 'SELLER_WIN' | 'MUTUAL_AGREEMENT' | 'REFUNDED' | 'NO_RESOLUTION'; amount?: number; notes: string }, res: Response) {
    this.logger.log(`Resolving dispute: ${disputeId} - Resolution: ${body.resolution}`);

    try {
      const result = await this.adminService.resolveDispute(disputeId, body.resolution, body.amount, body.notes);
      res.status(200).json(result);
    } catch (error) {
      this.logger.error(`Error resolving dispute: ${error.message}`);
      res.status(400).json({ error: error.message });
    }
  }

  /**
   * Escalate dispute
   * POST /api/admin/moderation/disputes/:disputeId/escalate
   */
  @Post('disputes/:disputeId/escalate')
  @RequireRoles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Escalate dispute (Admin only)' })
  async escalateDispute(disputeId: string, body: { reason: string }, res: Response) {
    this.logger.log(`Escalating dispute: ${disputeId} - Reason: ${body.reason}`);

    try {
      const result = await this.adminService.escalateDispute(disputeId, body.reason);
      res.status(200).json(result);
    } catch (error) {
      this.logger.error(`Error escalating dispute: ${error.message}`);
      res.status(400).json({ error: error.message });
    }
  }

  // ==========================================
  // USER MANAGEMENT
  // ==========================================

  /**
   * Suspend user account
   * POST /api/admin/moderation/users/:userId/suspend
   */
  @Post('users/:userId/suspend')
  @RequireRoles(UserRole.ADMIN, UserRole.MODERATOR)
  @ApiOperation({ summary: 'Suspend user account' })
  async suspendUser(userId: string, body: { reason: string }, res: Response) {
    this.logger.log(`Suspending user: ${userId} - Reason: ${body.reason}`);

    try {
      const result = await this.adminService.suspendUser(userId, body.reason);
      res.status(200).json(result);
    } catch (error) {
      this.logger.error(`Error suspending user: ${error.message}`);
      res.status(400).json({ error: error.message });
    }
  }

  /**
   * Reactivate suspended user
   * POST /api/admin/moderation/users/:userId/reactivate
   */
  @Post('users/:userId/reactivate')
  @RequireRoles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Reactivate suspended user' })
  async reactivateUser(userId: string, res: Response) {
    this.logger.log(`Reactivating user: ${userId}`);

    try {
      const result = await this.adminService.reactivateUser(userId);
      res.status(200).json(result);
    } catch (error) {
      this.logger.error(`Error reactivating user: ${error.message}`);
      res.status(400).json({ error: error.message });
    }
  }

  // ==========================================
  // MODERATION REPORTS
  // ==========================================

  /**
   * Get moderation reports
   * GET /api/admin/moderation/reports
   */
  @Get('reports')
  @RequireRoles(UserRole.ADMIN, UserRole.MODERATOR)
  @ApiOperation({ summary: 'Get moderation reports' })
  async getReports(status?: string, page: number = 1, limit: number = 20) {
    this.logger.debug(`Fetching reports - status: ${status}, page: ${page}`);

    return this.adminService.getModerationReports(status, page, limit);
  }

  /**
   * Resolve moderation report
   * POST /api/admin/moderation/reports/:reportId/resolve
   */
  @Post('reports/:reportId/resolve')
  @RequireRoles(UserRole.ADMIN, UserRole.MODERATOR)
  @ApiOperation({ summary: 'Resolve moderation report' })
  async resolveReport(reportId: string, body: { status: 'RESOLVED' | 'DISMISSED'; action?: string; notes: string }, res: Response) {
    this.logger.log(`Resolving report: ${reportId} - Status: ${body.status}`);

    try {
      const result = await this.adminService.resolveModerationReport(
        reportId,
        body.status,
        body.action,
        body.notes,
      );
      res.status(200).json(result);
    } catch (error) {
      this.logger.error(`Error resolving report: ${error.message}`);
      res.status(400).json({ error: error.message });
    }
  }

  // ==========================================
  // AUDIT LOGS
  // ==========================================

  /**
   * Get audit logs
   * GET /api/admin/moderation/audit-logs
   */
  @Get('audit-logs')
  @RequireRoles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Get audit logs (Admin only)' })
  async getAuditLogs(action?: string, resourceType?: string, userId?: string, page: number = 1, limit: number = 50) {
    this.logger.debug(`Fetching audit logs - action: ${action}, page: ${page}`);

    return this.adminService.getAuditLogs(action, resourceType, userId, page, limit);
  }
}
