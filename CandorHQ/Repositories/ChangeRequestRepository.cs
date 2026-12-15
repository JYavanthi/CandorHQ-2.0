
using CandorHQ.Data;
using CandorHQ.Interface;
using CandorHQ.Modules;
using Microsoft.EntityFrameworkCore;

namespace CandorHQ.Repositories
{
    public class ChangeRequestRepository : IChangeRequestRepository
    {
        private readonly CandorHqDbContext _context;

        public ChangeRequestRepository(CandorHqDbContext context)
        {
            _context = context;
        }

        // ==========================================
        // CHANGE REQUEST
        // ==========================================

        public async Task<List<ChangeRequest>> GetAllAsync()
        {
            return await _context.Set<ChangeRequest>()
                .AsNoTracking()
                .OrderByDescending(x => x.Itcrid)
                .ToListAsync();
        }

        public async Task<ChangeRequest?> GetByIdAsync(int id)
        {
            return await _context.Set<ChangeRequest>()
                .AsNoTracking()
                .FirstOrDefaultAsync(x => x.Itcrid == id);
        }

        // CREATE CHANGE REQUEST AS DRAFT
        public async Task<ChangeRequest> CreateAsync(
            ChangeRequest changeRequest)
        {
            await _context.Set<ChangeRequest>()
                .AddAsync(changeRequest);

            await _context.SaveChangesAsync();

            return changeRequest;
        }

        // ==========================================
        // SUBMIT CHANGE REQUEST FOR APPROVAL
        // ==========================================


        public async Task<ChangeRequest> SubmitForApprovalAsync(
            ChangeRequest changeRequest,
            string approverStage)
        {
            using var transaction =
                await _context.Database.BeginTransactionAsync();

            try
            {
                var now = DateTime.Now;

                // Find the existing saved draft.
                var existing = await _context.Set<ChangeRequest>()
                    .FirstOrDefaultAsync(x => x.Itcrid == changeRequest.Itcrid);

                if (existing == null)
                    throw new Exception("Change Request not found.");

                if (existing.IsSubmitted == true)
                    throw new Exception("This Change Request has already been submitted.");

                if (!existing.PlantId.HasValue)
                    throw new Exception("Plant is required.");

                // Update the existing Change Request.
                existing.Stage = "Initiated";
                existing.Status = "Pending Approval";
                existing.IsSubmitted = true;
                existing.ModifiedDt = now;

                // Find matching approver configuration.
                var configurations = await _context.Set<Approver>()
                    .AsNoTracking()
                    .Where(x =>
                        x.PlantId == existing.PlantId.Value &&
                        x.SupportId == existing.SupportId &&
                        x.CategoryId == existing.CategoryId &&
                        x.ClassificationId == existing.ClassificationId &&
                        x.Approverstage == approverStage)
                    .OrderBy(x => x.Level)
                    .ToListAsync();

                if (!configurations.Any())
                {
                    throw new Exception(
                        "No approver configuration found for the selected Plant, Support, Category, Classification and approval stage.");
                }

                var approvalRecords = new List<Crapprover>();

                foreach (var config in configurations)
                {
                    var supportTeamIds = new[]
                    {
                config.Approver1,
                config.Approver2,
                config.Approver3
            }
                    .Where(x => x.HasValue)
                    .Select(x => x!.Value)
                    .Distinct()
                    .ToList();

                    foreach (var supportTeamId in supportTeamIds)
                    {
                        var employeeId = await _context.Set<SupportTeam>()
                            .AsNoTracking()
                            .Where(x =>
                                x.SupportTeamId == supportTeamId &&
                                x.IsActive == true)
                            .Select(x => x.EmpId)
                            .FirstOrDefaultAsync();

                        if (!employeeId.HasValue)
                        {
                            throw new Exception(
                                $"No active employee found for Support Team ID {supportTeamId}.");
                        }

                        approvalRecords.Add(new Crapprover
                        {
                            PlantId = existing.PlantId.Value,
                            SupportId = existing.SupportId,
                            Crid = existing.Itcrid,

                            ApproverLevel = config.Level,
                            Stage = approverStage,
                            ApproverId = employeeId.Value,

                            ApprovedDt = now,
                            Status = "Pending",

                            CreatedBy = existing.CreatedBy,
                            CreatedDt = now
                        });
                    }
                }

                if (!approvalRecords.Any())
                {
                    throw new Exception("No valid approvers were configured.");
                }

                await _context.Set<Crapprover>()
                    .AddRangeAsync(approvalRecords);

                await _context.SaveChangesAsync();

                await transaction.CommitAsync();

                return existing;
            }
            catch
            {
                await transaction.RollbackAsync();
                throw;
            }
        }

        // UPDATE CHANGE REQUEST
        public async Task<ChangeRequest?> UpdateAsync(
            ChangeRequest changeRequest)
        {
            var existing = await _context.Set<ChangeRequest>()
                .FirstOrDefaultAsync(x =>
                    x.Itcrid == changeRequest.Itcrid);

            if (existing == null)
                return null;

            _context.Entry(existing)
                .CurrentValues.SetValues(changeRequest);

            existing.ModifiedDt = DateTime.Now;

            await _context.SaveChangesAsync();

            return existing;
        }

        // DELETE CHANGE REQUEST
        public async Task<bool> DeleteAsync(int id)
        {
            var existing = await _context.Set<ChangeRequest>()
                .FirstOrDefaultAsync(x => x.Itcrid == id);

            if (existing == null)
                return false;

            _context.Set<ChangeRequest>().Remove(existing);

            await _context.SaveChangesAsync();

            return true;
        }


        // ==========================================
        // MY ASSIGNED / FORWARDED TASKS
        // ==========================================

        public async Task<List<CrexecutionPlan>> GetMyAssignedTasksAsync(int userId)
        {
            return await _context.Set<CrexecutionPlan>()
                .AsNoTracking()
                .Where(x =>
                    x.AssignedTo == userId ||
                    (x.ForwardedTo == userId &&
                     x.ForwardStatus == "Forwarded"))
                .OrderByDescending(x => x.ItcrexecId)
                .ToListAsync();
        }

        // ==========================================
        // EXECUTION PLAN
        // ==========================================

        public async Task<List<CrexecutionPlan>>
            GetExecutionPlansByChangeRequestIdAsync(int changeRequestId)
        {
            return await _context.Set<CrexecutionPlan>()
                .AsNoTracking()
                .Where(x => x.Itcrid == changeRequestId)
                .OrderBy(x => x.ItcrexecId)
                .ToListAsync();
        }

        public async Task<CrexecutionPlan?> GetExecutionPlanByIdAsync(int id)
        {
            return await _context.Set<CrexecutionPlan>()
                .AsNoTracking()
                .FirstOrDefaultAsync(x => x.ItcrexecId == id);
        }

        public async Task<CrexecutionPlan> CreateExecutionPlanAsync(
            CrexecutionPlan executionPlan)
        {
            executionPlan.CreatedDt = DateTime.Now;

            await _context.Set<CrexecutionPlan>()
                .AddAsync(executionPlan);

            await _context.SaveChangesAsync();

            return executionPlan;
        }

        public async Task<CrexecutionPlan?> UpdateExecutionPlanAsync(
            CrexecutionPlan executionPlan)
        {
            var existing = await _context.Set<CrexecutionPlan>()
                .FirstOrDefaultAsync(x =>
                    x.ItcrexecId == executionPlan.ItcrexecId);

            if (existing == null)
                return null;

            var history = new CrexecutionPlanHistory
            {
                CrhistoryDt = DateTime.Now,

                ItcrexecId = existing.ItcrexecId,
                Itcrid = existing.Itcrid,
                SysLandscape = existing.SysLandscape,

                ExecutionStepName = existing.ExecutionStepName,
                ExecutionStepDesc = existing.ExecutionStepDesc,

                AssignedTo = existing.AssignedTo,
                StartDt = existing.StartDt,
                EndDt = existing.EndDt,
                Attachments = existing.Attachments,

                Status = existing.Status,
                ForwardStatus = existing.ForwardStatus,
                ForwardedTo = existing.ForwardedTo,
                ForwardedDt = existing.ForwardedDt,
                ReasonForwarded = existing.ReasonForwarded,

                Remarks = existing.Remarks,
                PickedStatus = existing.PickedStatus,
                PickedDt = existing.PickedDt,

                ActualStartDt = existing.ActualStartDt,
                ActualEndDt = existing.ActualEndDt,

                DependSysLandscape = existing.DependSysLandscape,
                DependTaskId = existing.DependTaskId,

                CreatedBy = existing.CreatedBy,
                CreatedDt = existing.CreatedDt,
                ModifiedBy = existing.ModifiedBy,
                ModifiedDt = existing.ModifiedDt
            };

            await _context.Set<CrexecutionPlanHistory>()
                .AddAsync(history);

            _context.Entry(existing)
                .CurrentValues.SetValues(executionPlan);

            existing.ModifiedDt = DateTime.Now;

            await _context.SaveChangesAsync();

            return existing;
        }

        // ==========================================
        // EXECUTION PLAN HISTORY
        // ==========================================

        public async Task<List<CrexecutionPlanHistory>>
            GetExecutionPlanHistoryAsync(int changeRequestId)
        {
            return await _context.Set<CrexecutionPlanHistory>()
                .AsNoTracking()
                .Where(x => x.Itcrid == changeRequestId)
                .OrderByDescending(x => x.CrhistoryDt)
                .ToListAsync();
        }

        // ==========================================
        // APPROVAL
        // ==========================================

        public async Task<List<Crapprover>>
            GetApprovalsByChangeRequestIdAsync(int changeRequestId)
        {
            return await _context.Set<Crapprover>()
                .AsNoTracking()
                .Where(x => x.Crid == changeRequestId)
                .OrderBy(x => x.ApproverLevel)
                .ThenBy(x => x.ItcrapproverId)
                .ToListAsync();
        }

        public async Task<Crapprover?> GetApprovalByIdAsync(int id)
        {
            return await _context.Set<Crapprover>()
                .AsNoTracking()
                .FirstOrDefaultAsync(x =>
                    x.ItcrapproverId == id);
        }

        public async Task<Crapprover> CreateApprovalAsync(
            Crapprover approval)
        {
            if (approval.CreatedDt == default)
                approval.CreatedDt = DateTime.Now;

            if (approval.ApprovedDt == default)
                approval.ApprovedDt = DateTime.Now;

            await _context.Set<Crapprover>()
                .AddAsync(approval);

            await _context.SaveChangesAsync();

            return approval;
        }


        public async Task<Crapprover?> UpdateApprovalAsync(
            Crapprover approval)
        {
            using var transaction = await _context.Database.BeginTransactionAsync();

            try
            {
                var existing = await _context.Set<Crapprover>()
                    .FirstOrDefaultAsync(x =>
                        x.ItcrapproverId == approval.ItcrapproverId);

                if (existing == null)
                    return null;

                var now = DateTime.Now;

                // 1. Save existing approval details into history.
                var history = new CrapproverHistory
                {
                    CrhistoryDt = now,

                    ItcrapproverId = existing.ItcrapproverId,

                    PlantId = existing.PlantId,
                    SupportId = existing.SupportId,
                    Crid = existing.Crid,

                    ApproverLevel = existing.ApproverLevel,
                    Stage = existing.Stage,
                    ApproverId = existing.ApproverId,

                    ApprovedDt = existing.ApprovedDt,

                    Remarks = existing.Remarks,
                    Comments = existing.Comments,
                    Status = existing.Status,
                    Attachment = existing.Attachment,

                    CreatedBy = existing.CreatedBy,
                    CreatedDt = existing.CreatedDt,
                    ModifiedBy = existing.ModifiedBy,
                    ModifiedDt = existing.ModifiedDt
                };

                await _context.Set<CrapproverHistory>()
                    .AddAsync(history);

                // 2. Update the selected approval record.
                _context.Entry(existing)
                    .CurrentValues.SetValues(approval);

                existing.ModifiedDt = now;

                await _context.SaveChangesAsync();

                // 3. Check all approvers for this RFC and approval stage.
                var approvals = await _context.Set<Crapprover>()
                    .Where(x =>
                        x.Crid == existing.Crid &&
                        x.Stage == existing.Stage)
                    .ToListAsync();

                // 4. Find the parent Change Request.
                var changeRequest = await _context.Set<ChangeRequest>()
                    .FirstOrDefaultAsync(x => x.Itcrid == existing.Crid);

                if (changeRequest == null)
                    throw new Exception("Change Request not found.");

                // 5. If any approver rejects, mark the request as rejected.
                if (approvals.Any(x =>
                    string.Equals(x.Status, "Rejected",
                        StringComparison.OrdinalIgnoreCase)))
                {
                    changeRequest.IsApproved = false;
                    changeRequest.Status = "Rejected";
                    changeRequest.Stage = "Rejected";
                    changeRequest.ModifiedDt = now;
                }
                // 6. If every approver has approved, update the parent request.
                else if (approvals.Any() &&
                    approvals.All(x =>
                        string.Equals(x.Status, "Approved",
                            StringComparison.OrdinalIgnoreCase)))
                {
                    changeRequest.IsApproved = true;
                    changeRequest.Status = "Approved";
                    changeRequest.Stage = "Approved";
                    changeRequest.ApprovedBy = existing.ApproverId;
                    changeRequest.ApprovedDt = now;
                    changeRequest.ModifiedDt = now;
                }

                await _context.SaveChangesAsync();

                await transaction.CommitAsync();

                return existing;
            }
            catch
            {
                await transaction.RollbackAsync();
                throw;
            }
        }
        // ==========================================
        // APPROVAL HISTORY
        // ==========================================

        public async Task<List<CrapproverHistory>>
            GetApprovalHistoryAsync(int changeRequestId)
        {
            return await _context.Set<CrapproverHistory>()
                .AsNoTracking()
                .Where(x => x.Crid == changeRequestId)
                .OrderByDescending(x => x.CrhistoryDt)
                .ToListAsync();
        }
    }
}
